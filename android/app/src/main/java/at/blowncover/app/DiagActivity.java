package at.blowncover.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.util.TypedValue;
import android.text.InputType;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;

/** Diagnose (erreichbar über langes Drücken aufs App-Icon): Status, Protokoll, Log teilen, Adresse für Tests (seit v0.4.1). */
public class DiagActivity extends Activity {
    private TextView treeInfo;

    private final Handler h = new Handler(Looper.getMainLooper());
    private Ui.Item svc, rdy;
    private TextView log;
    private ScrollView logScroll;
    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            refresh();
            h.postDelayed(this, 2000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Ui.BG);
        int p = Ui.dp(this, 16);
        root.setPadding(p, Ui.dp(this, 22), p, p);
        setContentView(root);

        root.addView(Ui.screenTitle(this, "Diagnose"));
        root.addView(Ui.text(this, "App v" + Prefs.ver(this) + " · " + Build.MANUFACTURER + " " + Build.MODEL
                + " · Android " + Build.VERSION.RELEASE, 13, Ui.MUT, null), Ui.lp(this, 6));
        ((TextView) root.getChildAt(1)).setTypeface(Ui.body(this, "").getTypeface());

        svc = new Ui.Item(this, "Dienst", "", null, null);
        rdy = new Ui.Item(this, "Standort · GPS · Benachrichtigungen · Akku", "", "Beheben", new View.OnClickListener() {
            public void onClick(View v) {
                startActivity(new Intent(DiagActivity.this, GameActivity.class).putExtra(GameActivity.EXTRA_READY, true));
                finish();
            }
        });
        rdy.title.setSingleLine(false);
        root.addView(svc.row, Ui.lp(this, 12));
        root.addView(rdy.row, Ui.lp(this, 6));

        // Darstellung zum Vergleichen (wirkt beim Zurückkehren ins Spiel)
        root.addView(Ui.label(this, "Darstellung (zum Testen)"), Ui.lp(this, 14));
        LinearLayout rr = new LinearLayout(this);
        rr.setOrientation(LinearLayout.HORIZONTAL);
        final Button pre = Ui.button(this, "", false, true, null), hz = Ui.button(this, "", false, true, null);
        pre.setText("Vorzeichnen: " + (Prefs.preRaster(this) ? "an" : "aus"));
        hz.setText("120 Hz: " + (Prefs.maxHz(this) ? "an" : "aus"));
        pre.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                boolean n = !Prefs.preRaster(DiagActivity.this);
                Prefs.set(DiagActivity.this, "preRaster", n);
                pre.setText("Vorzeichnen: " + (n ? "an" : "aus"));
            }
        });
        hz.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                boolean n = !Prefs.maxHz(DiagActivity.this);
                Prefs.set(DiagActivity.this, "maxHz", n);
                hz.setText("120 Hz: " + (n ? "an" : "aus"));
            }
        });
        LinearLayout.LayoutParams hl = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        hl.rightMargin = Ui.dp(this, 8);
        rr.addView(pre, hl);
        rr.addView(hz, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        root.addView(rr, Ui.lp(this, 6));

        // Adresse (seit v0.4.1): zum Testen einen anderen Pfad auf blowncover.app laden, z. B. /probe/
        root.addView(Ui.label(this, "Adresse (zum Testen)"), Ui.lp(this, 14));
        final TextView urlInfo = Ui.small(this, urlText());
        root.addView(urlInfo, Ui.lp(this, 4));
        final EditText urlIn = new EditText(this);
        urlIn.setSingleLine(true);
        urlIn.setText(Prefs.url(this).replace(Prefs.LIVE, "/"));
        urlIn.setTextColor(0xFFE4E2DD);
        urlIn.setHintTextColor(Ui.MUT);
        urlIn.setHint("/probe/");
        urlIn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        urlIn.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        int pd = Ui.dp(this, 12);
        urlIn.setPadding(pd, pd, pd, pd);
        urlIn.setBackground(Ui.box(this, Ui.PANEL2, Ui.LINE, 10));
        root.addView(urlIn, Ui.lp(this, 6));
        LinearLayout ur = new LinearLayout(this);
        ur.setOrientation(LinearLayout.HORIZONTAL);
        Button uSet = Ui.button(this, "Übernehmen", false, true, new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                setAddr(urlIn.getText().toString(), urlIn, urlInfo);
            }
        });
        Button uProbe = Ui.button(this, "Probe", false, true, new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                setAddr("/probe/", urlIn, urlInfo);
            }
        });
        Button uLive = Ui.button(this, "Live", false, true, new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                setAddr("/", urlIn, urlInfo);
            }
        });
        LinearLayout.LayoutParams th = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        th.rightMargin = Ui.dp(this, 8);
        LinearLayout.LayoutParams th2 = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        th2.rightMargin = Ui.dp(this, 8);
        ur.addView(uSet, th);
        ur.addView(uProbe, th2);
        ur.addView(uLive, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        root.addView(ur, Ui.lp(this, 6));

        // Replay-Ordner (SAF-Freigabe, seit v0.3.8): damit auch kopierte Replays in der Auswahl erscheinen
        root.addView(Ui.label(this, "Replay-Ordner"), Ui.lp(this, 14));
        treeInfo = Ui.small(this, ReplayTree.label(this));
        root.addView(treeInfo, Ui.lp(this, 4));
        root.addView(Ui.button(this, "Replay-Ordner freigeben", false, true, new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                try {
                    startActivityForResult(ReplayTree.pickIntent(), ReplayTree.REQ);
                } catch (Exception e) {
                    Diag.log(DiagActivity.this, "Replay-Ordner: Auswahl nicht zu öffnen " + e);
                }
            }
        }), Ui.lp(this, 6));

        root.addView(Ui.label(this, "Protokoll"), Ui.lp(this, 14));
        logScroll = new ScrollView(this);
        logScroll.setBackground(Ui.box(this, Ui.PANEL, Ui.LINE, 12));
        int lp = Ui.dp(this, 10);
        logScroll.setPadding(lp, lp, lp, lp);
        log = Ui.mono(this, "");
        log.setTextIsSelectable(true);
        logScroll.addView(log);
        LinearLayout.LayoutParams ll = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
        ll.topMargin = Ui.dp(this, 8);
        root.addView(logScroll, ll);

        root.addView(Ui.button(this, "Log teilen (Datei)", true, false, new View.OnClickListener() {
            public void onClick(View v) {
                share();
            }
        }), Ui.lp(this, 12));

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        Button stop = Ui.button(this, "Dienst beenden", false, false, new View.OnClickListener() {
            public void onClick(View v) {
                startService(new Intent(DiagActivity.this, LocationService.class).setAction(LocationService.ACT_STOP));
                h.postDelayed(new Runnable() {
                    public void run() {
                        refresh();
                    }
                }, 400);
            }
        });
        Button back = Ui.button(this, "Zurück zum Spiel", false, false, new View.OnClickListener() {
            public void onClick(View v) {
                startActivity(new Intent(DiagActivity.this, GameActivity.class));
                finish();
            }
        });
        LinearLayout.LayoutParams half = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        half.rightMargin = Ui.dp(this, 8);
        row.addView(stop, half);
        row.addView(back, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        root.addView(row, Ui.lp(this, 8));

    }

    private void share() {
        try {
            Uri u = LogProvider.snapshot(this);
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_STREAM, u);
            i.putExtra(Intent.EXTRA_SUBJECT, "Blown Cover Diagnose");
            i.setClipData(ClipData.newRawUri("Blown Cover Log", u));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent ch = Intent.createChooser(i, "Log teilen");
            ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(ch);
        } catch (Exception e) {
            Diag.log(this, "Log teilen FEHLER: " + e);
            Toast.makeText(this, "Log konnte nicht geteilt werden", Toast.LENGTH_LONG).show();
        }
    }

    private void refresh() {
        boolean run = LocationService.running;
        long age = LocationService.lastAt == 0 ? -1 : (SystemClock.elapsedRealtime() - LocationService.lastAt) / 1000;
        svc.title.setText(run ? "Dienst läuft" : "Dienst gestoppt");
        svc.set(this, run ? Ui.ST_OK : Ui.ST_WARN, run
                ? String.format(Locale.GERMANY, "%d Fixes · letzter vor %s s", LocationService.fixes, age < 0 ? "–" : String.valueOf(age))
                : "startet mit dem Spiel");
        String m = Checks.missing(this);
        rdy.set(this, m.isEmpty() ? Ui.ST_OK : Checks.required(this) ? Ui.ST_WARN : Ui.ST_NO, m.isEmpty() ? "alles bereit" : "fehlt: " + m);

        boolean atBottom = !logScroll.canScrollVertically(1);
        log.setText(Diag.tail(this, 200));
        if (atBottom) logScroll.post(new Runnable() {
            public void run() {
                logScroll.fullScroll(View.FOCUS_DOWN);
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        h.post(tick);
        logScroll.post(new Runnable() {
            public void run() {
                logScroll.fullScroll(View.FOCUS_DOWN);
            }
        });
    }

    @Override
    protected void onPause() {
        h.removeCallbacks(tick);
        super.onPause();
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == ReplayTree.REQ) {
            ReplayTree.onResult(this, res, data);
            if (treeInfo != null) treeInfo.setText(ReplayTree.label(this));
        }
    }

    private String urlText() {
        return Prefs.isTest(this) ? "Lädt gerade: " + Prefs.url(this) + " (nicht die Live-Seite)" : "Lädt gerade die Live-Seite (" + Prefs.LIVE + ")";
    }

    /** Neue Adresse speichern; die Spielansicht lädt beim Zurückkehren neu. */
    private void setAddr(String in, EditText f, TextView info) {
        String u = Prefs.setUrl(this, in);
        if (u == null) {
            Toast.makeText(this, "Nur Adressen auf blowncover.app", Toast.LENGTH_LONG).show();
            return;
        }
        f.setText(u.replace(Prefs.LIVE, "/"));
        info.setText(urlText());
        Diag.log(this, "Adresse eingestellt: " + u);
        Toast.makeText(this, "Gilt beim Zurückkehren ins Spiel", Toast.LENGTH_SHORT).show();
    }
}
