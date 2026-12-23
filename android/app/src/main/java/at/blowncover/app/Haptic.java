package at.blowncover.app;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

/**
 * Haptik für die Website (BlownNative.haptic, seit v0.4.1).
 * Eingebaute Effekte (ab Android 10) fühlen sich knackiger an als „Motor an/aus“ aus navigator.vibrate:
 * click, tick, heavy, double. Ältere Geräte bekommen ein ähnliches kurzes Muster.
 * Eigene Muster: "ms,amp,ms,amp,…" = abwechselnd Vibration und Pause, beginnend mit Vibration; amp 1–255 (bei Pausen egal).
 * "0" bzw. "stop" bricht eine laufende Vibration ab.
 */
final class Haptic {
    private Haptic() {}

    private static Vibrator vib(Context c) {
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                VibratorManager m = (VibratorManager) c.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                return m == null ? null : m.getDefaultVibrator();
            }
            return (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        } catch (Exception e) {
            return null;
        }
    }

    static void play(Context c, String kind) {
        Vibrator v = vib(c);
        if (v == null || !v.hasVibrator() || kind == null) return;
        String k = kind.trim().toLowerCase(java.util.Locale.ROOT);
        try {
            if (k.equals("0") || k.equals("stop")) {
                v.cancel();
                return;
            }
            VibrationEffect e = named(k);
            if (e == null) e = build(k.split(","), v.hasAmplitudeControl());
            if (e != null) v.vibrate(e);
        } catch (Exception ex) {
            Diag.log(c, "Haptik fehlgeschlagen (" + k + "): " + ex);
        }
    }

    private static VibrationEffect named(String k) {
        int id;
        switch (k) {
            case "click": id = 0; break;
            case "double": id = 1; break;
            case "tick": id = 2; break;
            case "heavy": id = 5; break;
            default: return null;
        }
        if (Build.VERSION.SDK_INT >= 29) {
            // VibrationEffect.EFFECT_CLICK=0, EFFECT_DOUBLE_CLICK=1, EFFECT_TICK=2, EFFECT_HEAVY_CLICK=5
            return VibrationEffect.createPredefined(id);
        }
        // Ersatz für Android 8/9
        switch (id) {
            case 1: return VibrationEffect.createWaveform(new long[]{0, 20, 80, 20}, new int[]{0, 200, 0, 200}, -1);
            case 2: return VibrationEffect.createOneShot(10, 120);
            case 5: return VibrationEffect.createOneShot(35, 255);
            default: return VibrationEffect.createOneShot(20, 200);
        }
    }

    /** Muster "v,amp,pause,_,v,amp,…": gerade Stellen = Dauer, ungerade = Stärke; Abschnitt 0 vibriert, 1 pausiert, 2 vibriert … */
    private static VibrationEffect build(String[] p, boolean amp) {
        int segs = (p.length + 1) / 2;
        long[] t = new long[segs + 1];
        int[] a = new int[segs + 1];
        t[0] = 0;
        a[0] = 0;
        for (int s = 0; s < segs; s++) {
            long ms = Math.max(0, Math.min(5000, Long.parseLong(p[2 * s].trim())));
            int am = 2 * s + 1 < p.length ? Integer.parseInt(p[2 * s + 1].trim()) : 255;
            boolean on = s % 2 == 0;
            t[s + 1] = ms;
            a[s + 1] = on ? (amp ? Math.max(1, Math.min(255, am)) : VibrationEffect.DEFAULT_AMPLITUDE) : 0;
        }
        return VibrationEffect.createWaveform(t, a, -1);
    }
}
