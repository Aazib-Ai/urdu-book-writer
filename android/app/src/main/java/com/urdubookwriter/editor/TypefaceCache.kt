package com.urdubookwriter.editor

import android.content.Context
import android.graphics.Typeface
import java.util.concurrent.ConcurrentHashMap

object TypefaceCache {
    private val cache = ConcurrentHashMap<String, Typeface>()

    fun getTypeface(context: Context, fontName: String): Typeface {
        return cache.getOrPut(fontName) {
            when (fontName) {
                "Noto Nastaliq Urdu" -> tryLoadFont(context, "fonts/NotoNastaliqUrdu-Regular.ttf")
                "Jameel Noori Nastaleeq" -> tryLoadFont(context, "fonts/JameelNooriNastaleeq.ttf")
                "Amiri Naskh" -> tryLoadFont(context, "fonts/Amiri-Regular.ttf")
                "Noto Sans Arabic" -> tryLoadFont(context, "fonts/NotoSansArabic-Regular.ttf")
                "System" -> Typeface.DEFAULT
                else -> Typeface.DEFAULT
            }
        }
    }

    private fun tryLoadFont(context: Context, path: String): Typeface {
        return try {
            Typeface.createFromAsset(context.assets, path)
        } catch (e: Exception) {
            e.printStackTrace()
            Typeface.DEFAULT
        }
    }
}
