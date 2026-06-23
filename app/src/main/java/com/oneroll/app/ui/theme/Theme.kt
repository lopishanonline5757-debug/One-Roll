package com.oneroll.app.ui.theme

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColors: ColorScheme = darkColorScheme(
    primary = White,
    onPrimary = Black,
    secondary = DarkSecondary,
    background = Black,
    onBackground = White,
    surface = DarkSurface,
    onSurface = White,
    surfaceVariant = DarkElevated,
    onSurfaceVariant = DarkTextSecondary,
    outline = DarkBorder,
    error = DarkError
)

private val LightColors: ColorScheme = lightColorScheme(
    primary = Black,
    onPrimary = White,
    secondary = Color(0xFF333333),
    background = White,
    onBackground = Black,
    surface = LightSurface,
    onSurface = Black,
    surfaceVariant = White,
    onSurfaceVariant = LightTextSecondary,
    outline = LightBorder,
    error = LightError
)

@Composable
fun OneRollTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = OneRollTypography,
        content = content
    )
}
