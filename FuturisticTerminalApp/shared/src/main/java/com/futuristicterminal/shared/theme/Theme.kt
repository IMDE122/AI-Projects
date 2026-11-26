package com.futuristicterminal.shared.theme

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.Color

// Cyberpunk Neon Color Palette
object NeonColors {
    // Primary Neon Colors
    val Cyan = Color(0xFF00FFFF)
    val Magenta = Color(0xFFFF00FF)
    val Yellow = Color(0xFFFFFF00)
    val Green = Color(0xFF00FF00)
    val Red = Color(0xFFFF0040)
    val Blue = Color(0xFF0080FF)
    val Orange = Color(0xFFFF8000)
    val Purple = Color(0xFFBF00FF)

    // Dark Variants
    val DarkCyan = Color(0xFF00CCCC)
    val DarkMagenta = Color(0xFFCC00CC)
    val DarkYellow = Color(0xFFCCCC00)
    val DarkGreen = Color(0xFF00CC00)

    // Background Colors
    val DeepBlack = Color(0xFF0A0A0F)
    val DarkSurface = Color(0xFF12121A)
    val DarkerSurface = Color(0xFF0D0D14)
    val CardBackground = Color(0xFF1A1A24)
    val ElevatedCard = Color(0xFF22222E)

    // Text Colors
    val PrimaryText = Color(0xFFE0E0E8)
    val SecondaryText = Color(0xFF9090A0)
    val MutedText = Color(0xFF606070)
    val AccentText = Cyan

    // Border/Glow Colors
    val NeonBorder = Cyan.copy(alpha = 0.6f)
    val NeonBorderMagenta = Magenta.copy(alpha = 0.6f)
    val SubtleBorder = Color(0xFF2A2A3A)

    // Status Colors
    val Success = Green
    val Warning = Yellow
    val Error = Red
    val Info = Blue
}

data class NeonTheme(
    val isDark: Boolean = true,
    val primaryColor: Color = NeonColors.Cyan,
    val secondaryColor: Color = NeonColors.Magenta,
    val accentColor: Color = NeonColors.Yellow,
    val backgroundColor: Color = NeonColors.DeepBlack,
    val surfaceColor: Color = NeonColors.DarkSurface,
    val textPrimary: Color = NeonColors.PrimaryText,
    val textSecondary: Color = NeonColors.SecondaryText,
) {
    val colorScheme: ColorScheme = if (isDark) {
        darkColorScheme(
            primary = primaryColor,
            secondary = secondaryColor,
            tertiary = accentColor,
            background = backgroundColor,
            surface = surfaceColor,
            onPrimary = NeonColors.DeepBlack,
            onSecondary = NeonColors.DeepBlack,
            onTertiary = NeonColors.DeepBlack,
            onBackground = textPrimary,
            onSurface = textPrimary,
            outline = NeonColors.SubtleBorder,
            outlineVariant = NeonColors.SubtleBorder.copy(alpha = 0.5f),
        )
    } else {
        lightColorScheme(
            primary = primaryColor,
            secondary = secondaryColor,
            tertiary = accentColor,
            background = Color.White,
            surface = Color(0xFFF5F5F5),
            onPrimary = Color.White,
            onSecondary = Color.White,
            onTertiary = Color.White,
            onBackground = Color.Black,
            onSurface = Color.Black,
            outline = Color(0xFFCCCCCC),
            outlineVariant = Color(0xFFE0E0E0),
        )
    }
}

@Composable
fun rememberNeonTheme(
    isDark: Boolean = true,
    primaryColor: Color = NeonColors.Cyan,
    secondaryColor: Color = NeonColors.Magenta,
): NeonTheme {
    val theme = remember {
        mutableStateOf(NeonTheme(
            isDark = isDark,
            primaryColor = primaryColor,
            secondaryColor = secondaryColor,
        ))
    }
    return theme.value
}

// Default theme instances
object DefaultThemes {
    val Cyberpunk = NeonTheme(
        primaryColor = NeonColors.Cyan,
        secondaryColor = NeonColors.Magenta,
        accentColor = NeonColors.Yellow,
    )

    val Matrix = NeonTheme(
        primaryColor = NeonColors.Green,
        secondaryColor = NeonColors.DarkGreen,
        accentColor = NeonColors.Yellow,
        backgroundColor = NeonColors.DeepBlack,
        surfaceColor = Color(0xFF0A1A0A),
    )

    val Synthwave = NeonTheme(
        primaryColor = NeonColors.Magenta,
        secondaryColor = NeonColors.Purple,
        accentColor = NeonColors.Orange,
        backgroundColor = Color(0xFF1A0A2E),
        surfaceColor = Color(0xFF240A3A),
    )

    val Ocean = NeonTheme(
        primaryColor = NeonColors.Blue,
        secondaryColor = NeonColors.Cyan,
        accentColor = NeonColors.Green,
        backgroundColor = Color(0xFF0A1A2E),
        surfaceColor = Color(0xFF0A243A),
    )

    val Fire = NeonTheme(
        primaryColor = NeonColors.Red,
        secondaryColor = NeonColors.Orange,
        accentColor = NeonColors.Yellow,
        backgroundColor = Color(0xFF2E0A0A),
        surfaceColor = Color(0xFF3A0A0A),
    )
}