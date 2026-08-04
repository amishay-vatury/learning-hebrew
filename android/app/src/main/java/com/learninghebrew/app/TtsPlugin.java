package com.learninghebrew.app;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.os.Bundle;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

@CapacitorPlugin(name = "Tts")
public class TtsPlugin extends Plugin implements TextToSpeech.OnInitListener {
    private TextToSpeech tts;
    private boolean ready = false;

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), this);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {}

            @Override
            public void onDone(String utteranceId) {
                notifyListeners("ttsDone", new JSObject());
            }

            @Override
            public void onError(String utteranceId) {
                notifyListeners("ttsDone", new JSObject());
            }

            @Override
            public void onStop(String utteranceId, boolean interrupted) {
                // Interrupted by a new speak() call — don't reset JS state;
                // the new utterance will fire ttsDone when it finishes.
            }
        });
    }

    @Override
    public void onInit(int status) {
        // Engine is ready; the language is selected per-utterance in speak(),
        // since this app needs both Hebrew and English voices.
        ready = status == TextToSpeech.SUCCESS;
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text");
        String lang = call.getString("lang", "en-US");
        Float rate = call.getFloat("rate", 0.85f);
        Float pitch = call.getFloat("pitch", 1.0f);

        JSObject result = new JSObject();

        if (text == null || text.isEmpty()) {
            result.put("success", false);
            result.put("reason", "empty-text");
            call.resolve(result);
            return;
        }

        if (!ready) {
            result.put("success", false);
            result.put("reason", "engine-not-ready");
            call.resolve(result);
            return;
        }

        Locale locale = Locale.forLanguageTag(lang);
        int langResult = tts.setLanguage(locale);
        if (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
            result.put("success", false);
            result.put("reason", "lang-unsupported");
            call.resolve(result);
            return;
        }

        tts.setSpeechRate(rate != null ? rate : 0.85f);
        tts.setPitch(pitch != null ? pitch : 1.0f);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, new Bundle(), "tts-utterance");

        result.put("success", true);
        call.resolve(result);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) {
            tts.stop();
        }
        call.resolve();
    }
}
