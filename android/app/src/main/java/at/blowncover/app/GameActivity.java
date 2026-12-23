package at.blowncover.app;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.location.Location;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Display;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.webkit.ConsoleMessage;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;
import org.json.JSONTokener;

import java.lang.ref.WeakReference;
import java.util.Locale;

/** Zeigt die Website in einem eingebetteten Browser und reicht Standort und Meldungen durch. */
public class GameActivity extends Activity {
    /** true, solange eine Spielansicht existiert (für den Dienst). */
    static volatile boolean alive;
    private static WeakReference<GameActivity> current = new WeakReference<>(null);

    /** Schließt die Spielansicht samt Aufgabe (für „Beenden“ in der Benachrichtigung). */
    static void closeAll() {
        final GameActivity a = current.get();
        if (a == null) return;
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                a.finishAndRemoveTask();
            }
        });
    }

    private WebView web;
    /** Offene Dateiauswahl der Seite (z. B. „Replay abspielen“). */
    private ValueCallback<Uri[]> fileCb;
    private static final int REQ_FILE = 7;
    private long loadStart;
    private String loadedUrl;
    private int loadedGen;
    /** Eigener Ordner für Replays und Analysen (MediaStore, ohne Speicherrecht, seit v0.3.6). */
    static final String DIR = "Documents/Blown Cover";
    private FrameLayout frame;
    private ReadyDialog ready;
    /** Hat der Spieler in dieser Sitzung schon auf „Spielen“ getippt (bzw. war alles bereit)? */
    private boolean playing;
    static final String EXTRA_READY = "showReady";

    /** Solange „Bereit machen“ offen ist: jede Sekunde prüfen (z. B. GPS über die Schnelleinstellungen eingeschaltet). */
    private final Runnable readyTick = new Runnable() {
        @Override
        public void run() {
            if (ready == null || !ready.showing()) return;
            afterChecksChanged();
            if (ready.showing()) h.postDelayed(this, 1000);
        }
    };
    private final Handler h = new Handler(Looper.getMainLooper());
    private long probeSent, probeGot;

    private final Runnable probeLoop = new Runnable() {
        @Override
        public void run() {
            probe();
            h.postDelayed(this, 30000);
        }
    };

    private final LocationService.Sink mySink = new LocationService.Sink() {
        @Override
        public void onLoc(Location l) {
            // Immer durchreichen: Die Seite schaltet ihre Anbindung erst später ein (beim Betreten der Lobby),
            // der Ausdruck prüft selbst, ob window.bcNativePos schon existiert.
            if (web == null) return;
            String js = String.format(Locale.US,
                    "window.bcNativePos&&window.bcNativePos(%.7f,%.7f,%.1f,%d)",
                    l.getLatitude(), l.getLongitude(), l.getAccuracy(), l.getTime());
            web.evaluateJavascript(js, null);
        }

        @Override
        public void onState(int code, String msg) {
            if (web == null) return;
            web.evaluateJavascript("window.bcNativeErr&&window.bcNativeErr(" + code + "," + JSONObject.quote(msg) + ")", null);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        alive = true;
        current = new WeakReference<>(this);
        web = new AwakeWebView(this);
        frame = new FrameLayout(this);
        frame.setBackgroundColor(Ui.BG);
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(frame);
        logWebViewVersion();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " BlownCoverApp/1");
        // Vorzeichnen und Bildrate: siehe applyRender() (seit v0.3.0 standardmäßig aus, wie im Chrome-Browser;
        // mit beidem an ruckelte das Replay und das Verschieben der Karte auf dem S20+).
        applyRender();
        // Darstellungsprozess der Seite auch im Hintergrund als wichtig markieren (wird seltener beendet).
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        WebView.setWebContentsDebuggingEnabled(true);

        web.addJavascriptInterface(new Bridge(), "BlownNative");

        // Downloads (z. B. „Analysedaten herunterladen“): WebView speichert blob:-Links nicht selbst.
        // Inhalt per JS aus der Seite holen und über BlownNative.saveFile() in „Dokumente/Blown Cover“ ablegen (seit v0.3.6).
        web.setDownloadListener(new android.webkit.DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String disp, String mime, long len) {
                Diag.log(GameActivity.this, "Download angefordert: " + (url.length() > 60 ? url.substring(0, 60) + "…" : url));
                if (url.startsWith("blob:") || url.startsWith("data:")) {
                    // Die CSP der Seite verbietet fetch(blob:) – daher die beim Erzeugen gemerkte Datei
                    // direkt im Speicher per FileReader lesen (kein Netzzugriff, keine CSP-Prüfung).
                    web.evaluateJavascript("(function(u){try{var a=document.querySelector('a[href=\"'+u+'\"]');"
                            + "var n=(a&&a.download)||'blowncover_download';"
                            + "var b=window.__bcBlobs&&window.__bcBlobs[u];"
                            + "if(!b){BlownNative.log('Download fehlgeschlagen: Datei nicht gefunden');return}"
                            + "delete window.__bcBlobs[u];"
                            + "var r=new FileReader();r.onload=function(){BlownNative.saveFile(n,b.type||'application/octet-stream',String(r.result))};"
                            + "r.onerror=function(){BlownNative.log('Download fehlgeschlagen: '+r.error)};r.readAsText(b)"
                            + "}catch(e){BlownNative.log('Download fehlgeschlagen: '+e)}})("
                            + JSONObject.quote(url) + ")", null);
                } else {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Exception e) {
                        Diag.log(GameActivity.this, "Download nicht möglich: " + e);
                    }
                }
            }
        });

        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView v, String url, Bitmap icon) {
                loadStart = SystemClock.elapsedRealtime();
                Diag.log(GameActivity.this, "Seite lädt: " + url);
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript(BLOB_HOOK, null);
                // Ohne vorheriges „Seite lädt“ meldet WebView beim Neuladen noch die alte Seite: dann nichts messen.
                if (loadStart == 0) return;
                long ms = SystemClock.elapsedRealtime() - loadStart;
                loadStart = 0;
                Diag.log(GameActivity.this, String.format(Locale.GERMANY, "Seite fertig nach %.1f s", ms / 1000.0));
                checkPage();
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) {
                    Diag.log(GameActivity.this, "Seitenfehler: " + e.getErrorCode() + " " + e.getDescription());
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                // Eigene Hosts (blowncover.app, www, alte github.io-Adresse samt Weiterleitung) bleiben in der WebView.
                String own = Uri.parse(Prefs.url(GameActivity.this)).getHost();
                String h = u.getHost();
                if (h != null && !h.equalsIgnoreCase(own) && !Prefs.ownHost(h)
                        && ("http".equals(u.getScheme()) || "https".equals(u.getScheme()))) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u));
                    } catch (Exception ignored) {
                    }
                    return true;
                }
                return false;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                Diag.log(GameActivity.this, "WebView-Prozess beendet (abgestürzt=" + d.didCrash() + ") – starte Seite neu");
                h.post(new Runnable() {
                    @Override
                    public void run() {
                        recreate();
                    }
                });
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                cb.invoke(origin, true, false);
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    // Seit v0.3.6: Dateiauswahl startet im Ordner „Dokumente/Blown Cover/Replays“ (einzige Dateiauswahl der Seite = Replay).
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    i.putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI, android.provider.DocumentsContract.buildDocumentUri(
                            "com.android.externalstorage.documents", "primary:" + DIR + "/Replays"));
                    try {
                        startActivityForResult(i, REQ_FILE);
                    } catch (Exception e1) {
                        Intent g = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                        startActivityForResult(Intent.createChooser(g, "Datei wählen"), REQ_FILE);
                    }
                    Diag.log(GameActivity.this, "Dateiauswahl geöffnet");
                    return true;
                } catch (Exception e) {
                    Diag.log(GameActivity.this, "Dateiauswahl FEHLER: " + e);
                    fileCb = null;
                    cb.onReceiveValue(null);
                    return false;
                }
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    String t = m.message();
                    if (t != null && t.length() > 160) t = t.substring(0, 160);
                    Diag.log(GameActivity.this, "JS-Fehler: " + t);
                }
                return true;
            }
        });

        LocationService.sink = mySink;
        // Start über einen Einladungslink (blowncover.app/CODE, App Links seit v0.3.3)? Dann den Link laden, sonst die Live-Seite.
        String link = linkUrl(getIntent());
        loadedUrl = link != null ? link : Prefs.url(this);
        loadedGen = Prefs.urlGen(this);
        Diag.log(this, "App v" + Prefs.ver(this) + " · Spiel öffnen: " + loadedUrl + (link != null ? " (Link)" : ""));
        web.loadUrl(fresh(loadedUrl));
        testHint();
        h.postDelayed(probeLoop, 30000);
        h.postDelayed(gameWatch, 3000);

        // Standort und Berechtigungen erst, wenn die Seite ein Spiel erstellt oder beitritt (BlownNative.ready()).
        // Für die Startseite und „Replay abspielen“ braucht es nichts. Aus der Diagnose („Bereit machen“) direkt zeigen.
        if (getIntent().getBooleanExtra(EXTRA_READY, false)) showReady();
    }

    private void showReady() {
        if (ready == null) {
            ready = new ReadyDialog(this, new ReadyDialog.Listener() {
                @Override
                public void onPlay() {
                    startPlaying();
                }
            });
        }
        ready.refresh();
        if (ready.root.getParent() == null) {
            frame.addView(ready.root, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            String m = Checks.missing(this);
            Diag.log(this, "Bereit machen: fehlt " + (m.isEmpty() ? "nichts" : m));
        }
        h.removeCallbacks(readyTick);
        h.postDelayed(readyTick, 1000);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        // Schnelleinstellungen oder Berechtigungsdialog geschlossen: sofort neu prüfen.
        if (hasFocus) afterChecksChanged();
    }

    private void hideReady() {
        h.removeCallbacks(readyTick);
        if (ready != null && ready.root.getParent() != null) frame.removeView(ready.root);
    }

    /** Pflichtpunkte erfüllt: Dialog schließen, Hintergrunddienst starten. */
    private void startPlaying() {
        hideReady();
        if (!playing) {
            String m = Checks.missing(this);
            Diag.log(this, "Spielen" + (m.isEmpty() ? " (alles bereit)" : " (fehlt noch: " + m + ")"));
        }
        playing = true;
        ensureService();
        if (pendingReady) {
            pendingReady = false;
            web.evaluateJavascript("window.bcReady&&bcReady()", null);
        }
    }

    /** Die Seite wartet auf „bereit“ (Spiel erstellen/beitreten). */
    private boolean pendingReady;

    /** Spiel offen (Lobby/laufend), aber noch nicht bereit gemacht? Dann jetzt: Dienst starten bzw. „Bereit machen“ zeigen.
     *  Fängt den Fall ab, dass die Seite ready() nicht aufruft (z. B. ältere Seite aus dem Zwischenspeicher). */
    private void ensureGame() {
        if (playing || (ready != null && ready.showing())) return;
        Diag.log(this, "Spiel erkannt ohne Bereitschaft – prüfe Berechtigungen");
        if (Checks.all(this)) startPlaying();
        else showReady();
    }

    private final Runnable gameWatch = new Runnable() {
        @Override
        public void run() {
            if (!alive || web == null) return;
            if (!playing) web.evaluateJavascript("(function(){try{return (typeof G!=='undefined'&&G&&G.status)?G.status:''}catch(e){return ''}})()",
                    new android.webkit.ValueCallback<String>() {
                        @Override
                        public void onReceiveValue(String v) {
                            if (v != null && v.length() > 2 && !"\"\"".equals(v)) ensureGame();
                        }
                    });
            h.postDelayed(this, 3000);
        }
    };

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (i.getBooleanExtra(EXTRA_READY, false)) showReady();
        // Einladungslink, während die App schon läuft: Link laden (läuft ein Spiel, steigt die Seite danach wieder ein).
        String link = linkUrl(i);
        if (link != null && web != null) {
            loadedUrl = link;
            Diag.log(this, "Link geöffnet: " + link);
            web.loadUrl(fresh(link));
        }
    }

    /** URL eines App-Links (https://blowncover.app/… bzw. www), sonst null. Einladung /CODE wird direkt zu /?c=CODE
     *  (spart den Umweg über 404.html, der den Frisch-Lade-Parameter verlieren würde). */
    static String linkUrl(Intent i) {
        if (i == null || !Intent.ACTION_VIEW.equals(i.getAction())) return null;
        Uri u = i.getData();
        if (u == null || !"https".equals(u.getScheme())) return null;
        String h = u.getHost();
        if (!"blowncover.app".equalsIgnoreCase(h) && !"www.blowncover.app".equalsIgnoreCase(h)) return null;
        String p = u.getPath() == null ? "" : u.getPath();
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("^/([A-Za-z2-9]{4,6})/?$").matcher(p);
        if (m.matches()) return Prefs.LIVE + "?c=" + m.group(1).toUpperCase(java.util.Locale.ROOT);
        return u.toString();
    }

    /** Seite immer frisch laden (GitHub Pages lässt sie sonst bis zu 10 Min im Zwischenspeicher). */
    /** Hinweis, solange eine Testadresse eingestellt ist (Diagnose → Adresse). */
    private void testHint() {
        if (Prefs.isTest(this))
            Toast.makeText(this, "Testadresse: " + Prefs.url(this).replace("https://", "") + " (Diagnose → Live)", Toast.LENGTH_LONG).show();
    }

    static String fresh(String url) {
        return Uri.parse(url).buildUpon().appendQueryParameter("app", String.valueOf(System.currentTimeMillis())).build().toString();
    }

    /** Hinweis + Ordnerauswahl für die Replay-Freigabe (einmal; „Später“ bzw. Abbruch = nicht erneut fragen). */
    private void askReplayTree() {
        ReplayTree.showHint(this, frame, new Runnable() {
            @Override
            public void run() {
                try {
                    startActivityForResult(ReplayTree.pickIntent(), ReplayTree.REQ);
                } catch (Exception e) {
                    Diag.log(GameActivity.this, "Replay-Ordner: Auswahl nicht zu öffnen " + e);
                }
            }
        }, new Runnable() {
            @Override
            public void run() {
                ReplayTree.setDeclined(GameActivity.this, true);
                Diag.log(GameActivity.this, "Replay-Ordner: später");
            }
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == ReplayTree.REQ) {
            // Website darf die Liste neu laden (optional: window.bcReplaysChanged)
            if (ReplayTree.onResult(this, res, data) && web != null)
                web.evaluateJavascript("window.bcReplaysChanged&&bcReplaysChanged()", null);
            return;
        }
        if (req == REQ_FILE && fileCb != null) {
            Uri[] r = WebChromeClient.FileChooserParams.parseResult(res, data);
            Diag.log(this, "Dateiauswahl: " + (r == null ? "abgebrochen" : r.length + " Datei"));
            fileCb.onReceiveValue(r);
            fileCb = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        afterChecksChanged();
    }

    /** Nach Rückkehr aus Einstellungen/Berechtigungsdialog: Dialog auffrischen, bei „alles grün“ direkt los. */
    private void afterChecksChanged() {
        if (ready == null || !ready.showing()) {
            // Pflicht verloren (z. B. GPS ausgeschaltet)? Dann Dialog wieder zeigen.
            if (playing && !Checks.required(this)) {
                playing = false;
                showReady();
            }
            return;
        }
        ready.refresh();
        if (Checks.all(this)) startPlaying();
    }

    /** Merkt sich alle per URL.createObjectURL erzeugten Dateien, damit Downloads ohne fetch(blob:) gelesen werden können. */
    private static final String BLOB_HOOK = "(function(){if(window.__bcBlobs)return;window.__bcBlobs={};var o=URL.createObjectURL;"
            + "URL.createObjectURL=function(b){var u=o.apply(URL,arguments);try{if(b instanceof Blob)window.__bcBlobs[u]=b}catch(e){}return u}})()";

    /** Nach dem Laden: Ladezeiten der Seite (Netz, Aufbau) ins Protokoll. */
    private void checkPage() {
        if (web == null) return;
        String js = "(function(){try{var n=performance.getEntriesByType('navigation')[0]||{};var r=performance.getEntriesByType('resource');"
                + "var c=0;for(var i=0;i<r.length;i++){if(r[i].transferSize===0&&r[i].decodedBodySize>0)c++}"
                + "return JSON.stringify({antwort:Math.round(n.responseStart||0),"
                + "aufgebaut:Math.round(n.domContentLoadedEventEnd||0),geladen:Math.round(n.loadEventEnd||0),dateien:r.length,ausCache:c})}"
                + "catch(e){return 'err '+e}})()";
        web.evaluateJavascript(js, new android.webkit.ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                try {
                    Object o = new JSONTokener(v).nextValue();
                    JSONObject j = new JSONObject(String.valueOf(o));
                    Diag.log(GameActivity.this, "Seitenzeiten (ms): " + j);
                } catch (Exception e) {
                    Diag.log(GameActivity.this, "Seitenzeiten: " + v);
                }
            }
        });
    }

    private String lastRender = "";

    /** Darstellungs-Schalter aus der Diagnose anwenden (beim Start und nach Rückkehr aus der Diagnose). */
    private void applyRender() {
        boolean pr = Prefs.preRaster(this), hz = Prefs.maxHz(this);
        String k = pr + "/" + hz;
        if (k.equals(lastRender)) return;
        lastRender = k;
        web.getSettings().setOffscreenPreRaster(pr);
        if (hz) maxRefreshRate();
        else {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.preferredDisplayModeId = 0;
            getWindow().setAttributes(lp);
        }
        Diag.log(this, "Darstellung: Vorzeichnen " + (pr ? "an" : "aus") + ", Bildrate " + (hz ? "höchste" : "Systemvorgabe"));
    }

    /** Höchste Bildwiederholrate bei gleicher Auflösung anfordern (z. B. 120 Hz statt 60 Hz bei Samsung). */
    private void maxRefreshRate() {
        try {
            Display d = getWindowManager().getDefaultDisplay();
            Display.Mode cur = d.getMode(), best = cur;
            for (Display.Mode m : d.getSupportedModes()) {
                if (m.getPhysicalWidth() == cur.getPhysicalWidth() && m.getPhysicalHeight() == cur.getPhysicalHeight()
                        && m.getRefreshRate() > best.getRefreshRate()) best = m;
            }
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.preferredDisplayModeId = best.getModeId();
            getWindow().setAttributes(lp);
            Diag.log(this, String.format(Locale.GERMANY, "Bildrate: angefordert %.0f Hz (vorher %.0f Hz, %dx%d)",
                    best.getRefreshRate(), cur.getRefreshRate(), cur.getPhysicalWidth(), cur.getPhysicalHeight()));
        } catch (Exception e) {
            Diag.log(this, "Bildrate FEHLER: " + e);
        }
    }

    private void logWebViewVersion() {
        try {
            PackageInfo p = WebView.getCurrentWebViewPackage();
            if (p != null) Diag.log(this, "WebView: " + p.packageName + " " + p.versionName);
        } catch (Exception ignored) {
        }
    }

    /** Dienst sicherstellen (z. B. bei Rückkehr über die Benachrichtigung). */
    private void ensureService() {
        boolean loc = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        if (!loc) return;
        try {
            startForegroundService(new Intent(this, LocationService.class));
        } catch (Exception e) {
            Diag.log(this, "Dienststart FEHLER: " + e);
        }
    }

    /** Fragt die Seite alle 30 s, ob sie noch lebt – so sieht man, ob sie bei Display-aus weiterläuft. */
    private void probe() {
        probe(false);
    }

    private void probe(final boolean quiet) {
        if (web == null) return;
        if (probeSent > probeGot) Diag.log(this, "Seite antwortet NICHT (letzte Abfrage unbeantwortet)");
        probeSent = SystemClock.elapsedRealtime();
        final long mine = probeSent;
        String js = "(function(){try{return JSON.stringify({hidden:document.hidden,status:(typeof G!=='undefined'&&G)?G.status:null,"
                + "pos:(typeof pos!=='undefined'&&pos)?1:0,fixAge:(typeof lastFix!=='undefined'&&lastFix)?Math.round((Date.now()-lastFix)/1000):null})}"
                + "catch(e){return 'err '+e}})()";
        web.evaluateJavascript(js, new android.webkit.ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                probeGot = mine;
                if (!quiet) Diag.log(GameActivity.this, "Seite: " + v);
                try {
                    Object o = new JSONTokener(v).nextValue();
                    JSONObject j = new JSONObject(String.valueOf(o));
                    LocationService.game = j.isNull("status") ? null : j.optString("status");
                } catch (Exception ignored) {
                }
            }
        });
    }

    @Override
    protected void onStart() {
        super.onStart();
        Diag.log(this, "Spielansicht sichtbar");
        setPageHidden(false);
        Notif.clearHistory();
    }

    /** Teilt der Seite mit, ob die Spielansicht verdeckt ist (die WebView selbst bleibt für den Browser „sichtbar“). */
    private void setPageHidden(boolean hidden) {
        if (web == null) return;
        web.evaluateJavascript("window.bcSetHidden?window.bcSetHidden(" + hidden + "):(window.bcHidden=" + hidden + ")", null);
    }

    /**
     * WebView, die dem Browser immer „Fenster sichtbar“ meldet. Sonst friert Chromium die Seite ein,
     * sobald Display aus / App im Hintergrund ist (Zeitgeber, Spielschleife und Meldungen stehen dann still).
     */
    static class AwakeWebView extends WebView {
        AwakeWebView(Context c) {
            super(c);
        }

        @Override
        protected void onWindowVisibilityChanged(int visibility) {
            super.onWindowVisibilityChanged(View.VISIBLE);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        // Adresse in der Diagnose geändert (seit v0.4.1): neu laden
        if (web != null && loadedGen != Prefs.urlGen(this)) {
            loadedGen = Prefs.urlGen(this);
            loadedUrl = Prefs.url(this);
            Diag.log(this, "Adresse geändert: " + loadedUrl);
            web.loadUrl(fresh(loadedUrl));
            testHint();
        }
        Updater.resume(this);
        applyRender();
        web.resumeTimers();
        afterChecksChanged();
    }

    @Override
    protected void onStop() {
        // Bewusst KEIN web.onPause()/pauseTimers(): die Seite soll im Hintergrund weiterlaufen.
        Diag.log(this, "Spielansicht nicht mehr sichtbar (Display aus oder andere App)");
        web.resumeTimers();
        setPageHidden(true);
        // Spielstatus sofort auffrischen: entscheidet, was beim Wegwischen passiert.
        probe(true);
        super.onStop();
    }

    @Override
    public void onBackPressed() {
        // „Bereit machen“ offen, aber noch kein Spiel: zurück zur Startseite der Seite statt App in den Hintergrund
        if (ready != null && ready.showing() && !playing) {
            hideReady();
            if (pendingReady) {
                pendingReady = false;
                web.evaluateJavascript("window.bcReadyCancel&&bcReadyCancel()", null);
            }
            Diag.log(this, "Bereit machen abgebrochen");
            return;
        }
        moveTaskToBack(true);
    }

    @Override
    protected void onDestroy() {
        alive = false;
        if (current.get() == this) current = new WeakReference<>(null);
        h.removeCallbacks(probeLoop);
        if (LocationService.sink == mySink) LocationService.sink = null;
        if (web != null) {
            // App in der Lobby geschlossen (Wegwischen oder „Beenden“): vorher sauber aus der Lobby austreten.
            if (isFinishing() && "lobby".equals(LocationService.game)) leaveLobbyThenDestroy(web);
            else web.destroy();
            web = null;
        }
        Diag.log(this, "Spielansicht beendet");
        super.onDestroy();
    }

    /** Ruft in der Seite die Website-eigene Funktion leaveGame() auf (in der Lobby ohne Rückfrage). */
    private static final String LEAVE_JS = "(function(){try{if(typeof G!=='undefined'&&G&&G.status==='lobby'&&typeof leaveGame==='function'){leaveGame();return 'ok'}return 'skip'}"
            + "catch(e){return 'err '+e}})()";

    /**
     * Meldet den Spieler über die Seite aus der Lobby ab und zerstört die WebView erst danach.
     * leaveGame() lädt am Ende die Seite neu – das ist das Signal „fertig“. Spätestens nach 8 s wird abgebrochen.
     */
    private void leaveLobbyThenDestroy(final WebView w) {
        LocationService.leavingLobby = true;
        final Context app = getApplicationContext();
        final Handler hh = new Handler(Looper.getMainLooper());
        final boolean[] done = {false};
        final Runnable fin = new Runnable() {
            @Override
            public void run() {
                if (done[0]) return;
                done[0] = true;
                try {
                    w.destroy();
                } catch (Exception ignored) {
                }
                LocationService.leavingLobby = false;
            }
        };
        Diag.log(this, "Lobby wird verlassen …");
        try {
            if (w.getParent() instanceof ViewGroup) ((ViewGroup) w.getParent()).removeView(w);
        } catch (Exception ignored) {
        }
        w.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView v, String url, Bitmap icon) {
                Diag.log(app, "Lobby verlassen");
                hh.post(fin);
            }
        });
        w.evaluateJavascript(LEAVE_JS, new android.webkit.ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"\"ok\"".equals(v)) {
                    Diag.log(app, "Lobby verlassen nicht möglich: " + v);
                    hh.post(fin);
                }
            }
        });
        hh.postDelayed(new Runnable() {
            @Override
            public void run() {
                if (!done[0]) Diag.log(app, "Lobby verlassen: keine Bestätigung (Zeitlimit)");
                fin.run();
            }
        }, 8000);
    }

    /** Schnittstelle für die Website: window.BlownNative */
    private class Bridge {
        @JavascriptInterface
        public String info() {
            return "{\"app\":1,\"ver\":\"" + Prefs.ver(GameActivity.this) + "\"}";
        }

        @JavascriptInterface
        public void notify(String title, String text) {
            Notif.event(GameActivity.this, title == null ? "Blown Cover" : title, text == null ? "" : text);
        }

        @JavascriptInterface
        public String lastPos() {
            Location l = LocationService.last;
            if (l == null) return "";
            return String.format(Locale.US, "{\"lat\":%.7f,\"lng\":%.7f,\"acc\":%.1f,\"t\":%d}",
                    l.getLatitude(), l.getLongitude(), l.getAccuracy(), l.getTime());
        }

        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        /** Speichert eine Datei der Seite (Text) in „Dokumente/Blown Cover/…“ (ab Android 10), sonst Teilen-Menü. */
        /** Spielanleitung (PDF von blowncover.app) in der PDF-Ansicht des Handys öffnen (seit v0.3.9). */
        @JavascriptInterface
        public void openPdf(final String url) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    DocOpener.open(GameActivity.this, url);
                }
            });
        }

        /** App-Update ohne Browser (seit v0.3.4): lädt die APK aus den GitHub-Releases und öffnet den Installer. */
        @JavascriptInterface
        public void update(final String url) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Updater.start(GameActivity.this, url);
                }
            });
        }

        /** Teilen über das Android-Menü (die WebView kennt navigator.share nicht). Seit v0.3.2. */
        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType("text/plain");
                        i.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                        i.putExtra(Intent.EXTRA_SUBJECT, "Blown Cover");
                        startActivity(Intent.createChooser(i, "Code teilen"));
                        Diag.log(GameActivity.this, "Teilen geöffnet");
                    } catch (Exception e) {
                        Diag.log(GameActivity.this, "Teilen fehlgeschlagen: " + e);
                    }
                }
            });
        }

        /** Liste der Replays, die die App selbst gespeichert hat (Dokumente/Blown Cover/Replays + ältere in Download),
         *  neueste zuerst, als JSON: [{id,name,size,t,dir}]. Für den Replay-Auswahlbildschirm der Website (seit v0.3.7). */
        @JavascriptInterface
        public String replays() {
            org.json.JSONArray out = new org.json.JSONArray();
            if (Build.VERSION.SDK_INT < 29) return out.toString();
            java.util.List<org.json.JSONObject> all = new java.util.ArrayList<>();
            java.util.Set<String> seen = new java.util.HashSet<>();
            android.database.Cursor c = null;
            try {
                String[] col = {android.provider.MediaStore.MediaColumns._ID, android.provider.MediaStore.MediaColumns.DISPLAY_NAME,
                        android.provider.MediaStore.MediaColumns.SIZE, android.provider.MediaStore.MediaColumns.DATE_MODIFIED,
                        android.provider.MediaStore.MediaColumns.RELATIVE_PATH};
                String sel = android.provider.MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ? AND ("
                        + android.provider.MediaStore.MediaColumns.RELATIVE_PATH + " LIKE ? OR "
                        + android.provider.MediaStore.MediaColumns.RELATIVE_PATH + " LIKE ?)";
                String[] args = {"blowncover_replay%", DIR + "/Replays%", "Download%"};
                c = getContentResolver().query(android.provider.MediaStore.Files.getContentUri("external"), col, sel, args,
                        android.provider.MediaStore.MediaColumns.DATE_MODIFIED + " DESC");
                while (c != null && c.moveToNext()) {
                    String n = c.getString(1);
                    if (n == null || !n.toLowerCase(java.util.Locale.ROOT).endsWith(".json")) continue;
                    String rp = c.getString(4) == null ? "" : c.getString(4);
                    org.json.JSONObject o = new org.json.JSONObject();
                    o.put("id", String.valueOf(c.getLong(0)));
                    o.put("name", n);
                    o.put("size", c.getLong(2));
                    o.put("t", c.getLong(3) * 1000L);
                    o.put("dir", rp.startsWith("Download") ? "Downloads" : "Replays");
                    if (seen.add(n + "|" + c.getLong(2))) all.add(o);
                }
            } catch (Exception e) {
                Diag.log(GameActivity.this, "Replay-Liste FEHLER: " + e);
            } finally {
                if (c != null) c.close();
            }
            // Seit v0.3.8: freigegebener Ordner (SAF) liefert auch von Hand kopierte Replays; Doppelte (Name+Größe) einmal.
            java.util.List<org.json.JSONObject> tr = new java.util.ArrayList<>();
            ReplayTree.list(GameActivity.this, tr);
            for (org.json.JSONObject o : tr) if (seen.add(o.optString("name") + "|" + o.optLong("size"))) all.add(o);
            java.util.Collections.sort(all, new java.util.Comparator<org.json.JSONObject>() {
                @Override
                public int compare(org.json.JSONObject x, org.json.JSONObject y) {
                    return Long.compare(y.optLong("t"), x.optLong("t"));
                }
            });
            for (org.json.JSONObject o : all) out.put(o);
            if (ReplayTree.tree(GameActivity.this) == null && !ReplayTree.declined(GameActivity.this) && !ReplayTree.askedNow) {
                ReplayTree.askedNow = true;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        askReplayTree();
                    }
                });
            }
            return out.toString();
        }

        /** Inhalt eines Replays aus replays() (id), "" bei Fehler. Seit v0.3.7. */
        @JavascriptInterface
        public String readReplay(String id) {
            if (Build.VERSION.SDK_INT < 29 || id == null) return "";
            try {
                Uri u;
                if (id.startsWith("content://")) {
                    u = Uri.parse(id);
                    if (!ReplayTree.allowed(GameActivity.this, u)) throw new Exception("nicht im freigegebenen Ordner");
                } else {
                    u = android.content.ContentUris.withAppendedId(android.provider.MediaStore.Files.getContentUri("external"), Long.parseLong(id));
                }
                java.io.InputStream in = getContentResolver().openInputStream(u);
                if (in == null) return "";
                java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
                byte[] buf = new byte[64 * 1024];
                int n;
                try {
                    while ((n = in.read(buf)) > 0) {
                        b.write(buf, 0, n);
                        if (b.size() > 30 * 1024 * 1024) throw new Exception("Datei zu groß");
                    }
                } finally {
                    in.close();
                }
                return b.toString("UTF-8");
            } catch (Exception e) {
                Diag.log(GameActivity.this, "Replay lesen FEHLER (" + id + "): " + e);
                return "";
            }
        }

        /** Zielordner (relativ zum Speicher) nach Dateiname: Replays, Analysen, sonst direkt „Blown Cover“. */
        private String saveDir(String n) {
            String l = n.toLowerCase(java.util.Locale.ROOT);
            if (l.startsWith("blowncover_replay")) return DIR + "/Replays";
            if (l.startsWith("blowncover_analyse")) return DIR + "/Analysen";
            return DIR;
        }

        @JavascriptInterface
        public void saveFile(final String name, final String mime, final String content) {
            final String n = (name == null || name.trim().isEmpty()) ? "blowncover_download" : name.replaceAll("[\\\\/:*?\"<>|]", "_");
            final String m = (mime == null || mime.isEmpty()) ? "application/octet-stream" : mime;
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentResolver cr = getContentResolver();
                    android.content.ContentValues v = new android.content.ContentValues();
                    // Seit v0.3.6: eigener Ordner „Dokumente/Blown Cover“, Replays und Analysen in Unterordnern.
                    final String rel = saveDir(n);
                    v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, n);
                    v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, m);
                    v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, rel + "/");
                    v.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1);
                    Uri u = cr.insert(android.provider.MediaStore.Files.getContentUri("external"), v);
                    if (u == null) throw new Exception("Datei nicht anlegbar in " + rel);
                    java.io.OutputStream o = cr.openOutputStream(u);
                    if (o == null) throw new Exception("Datei nicht beschreibbar");
                    o.write(content.getBytes("UTF-8"));
                    o.close();
                    v.clear();
                    v.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0);
                    cr.update(u, v, null, null);
                    Diag.log(GameActivity.this, "Download gespeichert: " + rel + "/" + n + " (" + content.length() / 1024 + " KB)");
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            android.widget.Toast.makeText(GameActivity.this, "Gespeichert in „" + rel.replace("Documents/", "Dokumente/") + "“:\n" + n, android.widget.Toast.LENGTH_LONG).show();
                        }
                    });
                } else {
                    final Uri u = LogProvider.put(GameActivity.this, n, content);
                    Diag.log(GameActivity.this, "Download zum Teilen bereit: " + n);
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            Intent i = new Intent(Intent.ACTION_SEND).setType(m).putExtra(Intent.EXTRA_STREAM, u)
                                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            i.setClipData(android.content.ClipData.newRawUri(n, u));
                            Intent ch = Intent.createChooser(i, "Datei speichern oder teilen");
                            ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(ch);
                        }
                    });
                }
            } catch (Exception e) {
                Diag.log(GameActivity.this, "Download speichern FEHLER: " + e);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        android.widget.Toast.makeText(GameActivity.this, "Datei konnte nicht gespeichert werden", android.widget.Toast.LENGTH_LONG).show();
                    }
                });
            }
        }

        /** Haptik (seit v0.4.1). kind = Name eines eingebauten Effekts (click, tick, heavy, double) oder
         *  Muster "ms,amp,ms,amp,…" (Pause/Vibration abwechselnd beginnend mit Vibration, amp 1–255). */
        @JavascriptInterface
        public void haptic(String kind) {
            Haptic.play(GameActivity.this, kind);
        }

        @JavascriptInterface
        public void log(String s) {
            Diag.log(GameActivity.this, "Web: " + s);
        }

        /** Seite will ein Spiel erstellen/beitreten: true = alles bereit (Dienst läuft), false = „Bereit machen“ wird gezeigt, danach ruft die App bcReady(). */
        @JavascriptInterface
        public boolean ready() {
            // Schon im Spielmodus (Dienst läuft, „Spielen“ bestätigt) oder alles grün: direkt weiter
            final boolean ok = playing || Checks.all(GameActivity.this);
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (ok) startPlaying();
                    else {
                        pendingReady = true;
                        showReady();
                    }
                }
            });
            return ok;
        }

        @JavascriptInterface
        public void stopTracking() {
            startService(new Intent(GameActivity.this, LocationService.class).setAction(LocationService.ACT_STOP));
        }
    }
}
