package com.urdubookwriter.editor

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.text.Editable
import android.text.Spannable
import android.text.TextWatcher
import android.text.style.BackgroundColorSpan
import android.text.style.ForegroundColorSpan
import android.text.style.RelativeSizeSpan
import android.text.style.StyleSpan
import android.text.style.TypefaceSpan
import android.text.style.UnderlineSpan
import android.view.Gravity
import android.view.View
import androidx.appcompat.widget.AppCompatEditText
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.WritableArray
import com.facebook.react.uimanager.events.RCTEventEmitter

class UrduRichEditText(context: Context) : AppCompatEditText(context) {

    init {
        layoutDirection = View.LAYOUT_DIRECTION_RTL
        gravity = Gravity.RIGHT or Gravity.TOP
        
        addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
            override fun afterTextChanged(s: Editable?) {
                emitContentChangeEvent()
            }
        })
    }

    override fun onSelectionChanged(selStart: Int, selEnd: Int) {
        super.onSelectionChanged(selStart, selEnd)
        emitSelectionChangeEvent(selStart, selEnd)
    }

    fun applySpan(type: String, start: Int, end: Int, value: Any?) {
        val spannable = text ?: return
        when (type) {
            "bold" -> {
                val existing = spannable.getSpans(start, end, StyleSpan::class.java).filter { it.style == Typeface.BOLD }
                if (existing.isNotEmpty()) {
                    existing.forEach { spannable.removeSpan(it) }
                } else {
                    spannable.setSpan(StyleSpan(Typeface.BOLD), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
                }
            }
            "italic" -> {
                val existing = spannable.getSpans(start, end, StyleSpan::class.java).filter { it.style == Typeface.ITALIC }
                if (existing.isNotEmpty()) {
                    existing.forEach { spannable.removeSpan(it) }
                } else {
                    spannable.setSpan(StyleSpan(Typeface.ITALIC), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
                }
            }
            "underline" -> {
                val existing = spannable.getSpans(start, end, UnderlineSpan::class.java)
                if (existing.isNotEmpty()) {
                    existing.forEach { spannable.removeSpan(it) }
                } else {
                    spannable.setSpan(UnderlineSpan(), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
                }
            }
            "color" -> {
                val existing = spannable.getSpans(start, end, ForegroundColorSpan::class.java)
                existing.forEach { spannable.removeSpan(it) }
                
                val colorString = value as? String
                if (!colorString.isNullOrEmpty() && colorString != "clear") {
                    try {
                        val color = Color.parseColor(colorString)
                        spannable.setSpan(ForegroundColorSpan(color), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                }
            }
            "backgroundColor" -> {
                val colorString = value as? String ?: return
                try {
                    val color = Color.parseColor(colorString)
                    spannable.setSpan(BackgroundColorSpan(color), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
            "heading" -> {
                val existing = spannable.getSpans(start, end, RelativeSizeSpan::class.java)
                existing.forEach { spannable.removeSpan(it) }
                
                val level = when (value) {
                    is Number -> value.toInt()
                    is String -> value.replace("H", "").replace("h", "").toIntOrNull() ?: 1
                    else -> 1
                }
                val sizeMultiplier = when (level) {
                    1 -> 1.4f
                    2 -> 1.2f
                    3 -> 1.1f
                    else -> 1.0f
                }
                spannable.setSpan(RelativeSizeSpan(sizeMultiplier), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
            }
            "size", "fontSizeMultiplier" -> {
                val existing = spannable.getSpans(start, end, RelativeSizeSpan::class.java)
                existing.forEach { spannable.removeSpan(it) }
                
                val multiplier = when (value) {
                    is Number -> value.toFloat()
                    is String -> value.toFloatOrNull() ?: 1.0f
                    else -> 1.0f
                }
                spannable.setSpan(RelativeSizeSpan(multiplier), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
            }
            "font" -> {
                val fontName = value as? String ?: return
                val typeface = TypefaceCache.getTypeface(context, fontName)
                spannable.setSpan(CustomTypefaceSpan(typeface), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
            }
        }
    }

    fun insertDiacritic(diacriticChar: String) {
        val editable = text ?: return
        val start = selectionStart
        val end = selectionEnd

        if (start < 0) return

        if (end - start >= 1) {
            // Check if selecting a single base letter
            val selectedText = editable.substring(start, end)
            // Simplified check: assume it's one letter if it's one char long, or a base character.
            if (selectedText.length == 1) {
                // Do not delete, append the mark
                editable.insert(end, diacriticChar)
                setSelection(end + diacriticChar.length)
            } else {
                editable.replace(start, end, diacriticChar)
            }
        } else {
            // Cursor position
            if (start > 0) {
                editable.insert(start, diacriticChar)
            } else {
                editable.insert(0, diacriticChar)
            }
        }
    }

    private fun emitContentChangeEvent() {
        val reactContext = context as? ReactContext ?: return
        val event = Arguments.createMap()
        event.putString("text", text?.toString() ?: "")
        
        // Mock active spans for now
        val activeSpans: WritableArray = Arguments.createArray()
        event.putArray("activeSpans", activeSpans)
        
        reactContext.getJSModule(RCTEventEmitter::class.java).receiveEvent(
            id,
            "topContentChange",
            event
        )
    }

    private fun emitSelectionChangeEvent(start: Int, end: Int) {
        val reactContext = context as? ReactContext ?: return
        val event = Arguments.createMap()
        event.putInt("start", start)
        event.putInt("end", end)
        
        val selectedText = if (start >= 0 && end >= 0 && start <= end && text != null) {
            text!!.substring(start, end)
        } else {
            ""
        }
        event.putString("selectedText", selectedText)
        
        // Format flags Mock
        event.putMap("activeFormatFlags", Arguments.createMap())
        
        reactContext.getJSModule(RCTEventEmitter::class.java).receiveEvent(
            id,
            "topSelectionChange",
            event
        )
    }
}

class CustomTypefaceSpan(private val typeface: Typeface) : TypefaceSpan("") {
    override fun updateDrawState(ds: android.text.TextPaint) {
        applyCustomTypeFace(ds, typeface)
    }

    override fun updateMeasureState(paint: android.text.TextPaint) {
        applyCustomTypeFace(paint, typeface)
    }

    private fun applyCustomTypeFace(paint: android.graphics.Paint, tf: Typeface) {
        val oldStyle = paint.typeface?.style ?: 0
        val fake = oldStyle and tf.style.inv()
        if (fake and Typeface.BOLD != 0) {
            paint.isFakeBoldText = true
        }

        if (fake and Typeface.ITALIC != 0) {
            paint.textSkewX = -0.25f
        }

        paint.typeface = tf
    }
}
