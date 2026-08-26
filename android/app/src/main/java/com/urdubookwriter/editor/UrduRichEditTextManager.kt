package com.urdubookwriter.editor

import android.graphics.Color
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.common.MapBuilder
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

class UrduRichEditTextManager : SimpleViewManager<UrduRichEditText>() {

    override fun getName(): String {
        return "UrduRichEditText"
    }

    override fun createViewInstance(reactContext: ThemedReactContext): UrduRichEditText {
        return UrduRichEditText(reactContext)
    }

    @ReactProp(name = "rawText")
    fun setRawText(view: UrduRichEditText, rawText: String?) {
        val currentText = view.text?.toString() ?: ""
        val newText = rawText ?: ""
        if (currentText != newText) {
            view.setText(newText)
        }
    }

    @ReactProp(name = "initialText")
    fun setInitialText(view: UrduRichEditText, initialText: String?) {
        setRawText(view, initialText)
    }

    @ReactProp(name = "fontFamily")
    fun setFontFamily(view: UrduRichEditText, fontFamily: String?) {
        if (fontFamily != null) {
            val typeface = TypefaceCache.getTypeface(view.context, fontFamily)
            view.typeface = typeface
        }
    }

    @ReactProp(name = "fontSize")
    fun setFontSize(view: UrduRichEditText, fontSize: Float) {
        view.textSize = fontSize
    }

    @ReactProp(name = "lineSpacing")
    fun setLineSpacing(view: UrduRichEditText, lineSpacing: Float) {
        view.setLineSpacing(0f, lineSpacing)
    }

    @ReactProp(name = "textColor")
    fun setTextColor(view: UrduRichEditText, textColor: String?) {
        if (textColor != null) {
            try {
                view.setTextColor(Color.parseColor(textColor))
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any>? {
        return mutableMapOf(
            "topContentChange" to mapOf("registrationName" to "onContentChange"),
            "topSelectionChange" to mapOf("registrationName" to "onSelectionChange")
        )
    }

    override fun getCommandsMap(): Map<String, Int> {
        return mapOf(
            "COMMAND_APPLY_STYLE" to COMMAND_APPLY_STYLE,
            "COMMAND_INSERT_DIACRITIC" to COMMAND_INSERT_DIACRITIC,
            "COMMAND_SET_GLOBAL_FONT" to COMMAND_SET_GLOBAL_FONT,
            "COMMAND_INSERT_TEXT" to COMMAND_INSERT_TEXT,
            "applyBold" to COMMAND_APPLY_STYLE,
            "applyItalic" to COMMAND_APPLY_STYLE,
            "applyUnderline" to COMMAND_APPLY_STYLE,
            "applyColor" to COMMAND_APPLY_STYLE,
            "applyFontToSelection" to COMMAND_APPLY_STYLE,
            "applyHeading" to COMMAND_APPLY_STYLE,
            "applyFontSizeMultiplier" to COMMAND_APPLY_STYLE,
            "insertDiacritic" to COMMAND_INSERT_DIACRITIC,
            "setGlobalFont" to COMMAND_SET_GLOBAL_FONT,
            "insertText" to COMMAND_INSERT_TEXT
        )
    }

    override fun receiveCommand(root: UrduRichEditText, commandId: Int, args: ReadableArray?) {
        when (commandId) {
            COMMAND_APPLY_STYLE -> {
                val type = args?.getString(0)
                val start = if (args != null && args.size() > 1 && !args.isNull(1)) args.getInt(1) else root.selectionStart
                val end = if (args != null && args.size() > 2 && !args.isNull(2)) args.getInt(2) else root.selectionEnd
                val value = if (args != null && args.size() > 3 && !args.isNull(3)) {
                    if (args.getType(3) == com.facebook.react.bridge.ReadableType.String) {
                        args.getString(3)
                    } else if (args.getType(3) == com.facebook.react.bridge.ReadableType.Number) {
                        args.getInt(3)
                    } else {
                        null
                    }
                } else null
                if (type != null) {
                    root.applySpan(type, start, end, value)
                }
            }
            COMMAND_INSERT_DIACRITIC -> {
                val diacritic = args?.getString(0)
                if (diacritic != null) {
                    root.insertDiacritic(diacritic)
                }
            }
            COMMAND_SET_GLOBAL_FONT -> {
                val fontName = args?.getString(0)
                if (fontName != null) {
                    setFontFamily(root, fontName)
                }
            }
            COMMAND_INSERT_TEXT -> {
                val text = args?.getString(0)
                if (text != null) {
                    root.text?.insert(root.selectionStart, text)
                }
            }
        }
    }

    override fun receiveCommand(root: UrduRichEditText, commandId: String, args: ReadableArray?) {
        when (commandId) {
            "COMMAND_APPLY_STYLE", "applyBold", "applyItalic", "applyUnderline", "applyColor", "applyFontToSelection", "applyHeading", "applyFontSizeMultiplier" ->
                receiveCommand(root, COMMAND_APPLY_STYLE, args)
            "COMMAND_INSERT_DIACRITIC", "insertDiacritic" ->
                receiveCommand(root, COMMAND_INSERT_DIACRITIC, args)
            "COMMAND_SET_GLOBAL_FONT", "setGlobalFont" ->
                receiveCommand(root, COMMAND_SET_GLOBAL_FONT, args)
            "COMMAND_INSERT_TEXT", "insertText" ->
                receiveCommand(root, COMMAND_INSERT_TEXT, args)
        }
    }

    companion object {
        const val COMMAND_APPLY_STYLE = 1
        const val COMMAND_INSERT_DIACRITIC = 2
        const val COMMAND_SET_GLOBAL_FONT = 3
        const val COMMAND_INSERT_TEXT = 4
    }
}
