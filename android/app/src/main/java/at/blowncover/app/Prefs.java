package at.blowncover.app;

import android.content.Context;

/** Adresse, die die App lädt: die Live-Seite, zum Testen (Diagnose, seit v0.4.1) ein anderer Pfad auf blowncover.app. */
final class Prefs {
    static final String LIVE = "https://blowncover.app/";

    /** Hosts, die in der WebView bleiben (eigene Domain + alte Adresse, die per 301 weiterleitet). Alles andere öffnet extern. */
    static final String[] OWN_HOSTS = {"blowncover.app", "www.blowncover.app", "nelodersack.github.io"};

    static boolean ownHost(String h) {
        if (h == null) return false;
        for (String o : OWN_HOSTS) if (o.equalsIgnoreCase(h)) return true;
        return false;
    }

    /** Versionsname aus dem installierten Paket (build.gradle: versionName). */
    static String ver(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName;
        } catch (Exception e) {
            return "?";
        }
    }

    private Prefs() {}

    /** Eingestellte Adresse (nur https://blowncover.app/… oder www), sonst die Live-Seite. */
    static String url(Context c) {
        String u = sp(c).getString("url", null);
        return u != null && okUrl(u) ? u : LIVE;
    }

    static boolean isTest(Context c) {
        return !LIVE.equals(url(c));
    }

    /** Zähler, der bei jeder Adressänderung steigt: die Spielansicht lädt dann neu. */
    static int urlGen(Context c) {
        return sp(c).getInt("urlGen", 0);
    }

    /** Nur die eigene Domain: jede geladene Seite darf die Bridge benutzen (Dateien, Updates). */
    static boolean okUrl(String u) {
        try {
            android.net.Uri x = android.net.Uri.parse(u);
            String h = x.getHost();
            return "https".equals(x.getScheme()) && x.getUserInfo() == null && x.getPort() == -1
                    && ("blowncover.app".equalsIgnoreCase(h) || "www.blowncover.app".equalsIgnoreCase(h));
        } catch (Exception e) {
            return false;
        }
    }

    /** Eingabe aus der Diagnose: „probe“, „/probe/“ oder volle Adresse. Liefert die gespeicherte Adresse oder null (ungültig). */
    static String setUrl(Context c, String in) {
        String t = in == null ? "" : in.trim();
        String u;
        if (t.isEmpty() || t.equals("/")) u = LIVE;
        else if (t.startsWith("https://") || t.startsWith("http://")) u = t;
        else u = LIVE + (t.startsWith("/") ? t.substring(1) : t);
        if (u.startsWith("http://")) u = "https://" + u.substring(7);
        if (!okUrl(u)) return null;
        // Ordner ohne Dateiendung bekommen einen Schrägstrich (probe → probe/), damit relative Pfade stimmen
        android.net.Uri x = android.net.Uri.parse(u);
        String path = x.getPath() == null ? "/" : x.getPath();
        String last = path.substring(path.lastIndexOf('/') + 1);
        if (!last.isEmpty() && !last.contains(".") && x.getQuery() == null && x.getFragment() == null) u = u + "/";
        sp(c).edit().putString("url", u).putInt("urlGen", urlGen(c) + 1).apply();
        return u;
    }

    // Darstellung (seit v0.3.0, Schalter in der Diagnose): Standard wie im Chrome-Browser.
    // preRaster = Seite auch außerhalb des sichtbaren Bereichs vorzeichnen; maxHz = höchste Bildrate erzwingen (z. B. 120 Hz).
    static boolean preRaster(Context c) {
        return sp(c).getBoolean("preRaster", false);
    }

    static boolean maxHz(Context c) {
        return sp(c).getBoolean("maxHz", false);
    }

    static void set(Context c, String k, boolean v) {
        sp(c).edit().putBoolean(k, v).apply();
    }

    private static android.content.SharedPreferences sp(Context c) {
        return c.getSharedPreferences("bc_render", Context.MODE_PRIVATE);
    }
}
