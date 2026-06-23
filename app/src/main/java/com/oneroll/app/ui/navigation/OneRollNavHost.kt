package com.oneroll.app.ui.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.oneroll.app.ui.screens.album.AlbumScreen
import com.oneroll.app.ui.screens.camera.CameraScreen
import com.oneroll.app.ui.screens.createevent.CreateEventScreen
import com.oneroll.app.ui.screens.dashboard.EventDashboardScreen
import com.oneroll.app.ui.screens.home.HomeScreen
import com.oneroll.app.ui.screens.join.JoinScreen
import com.oneroll.app.ui.screens.join.QrScannerScreen
import com.oneroll.app.ui.screens.manageevent.ManageEventScreen
import com.oneroll.app.ui.screens.members.MembersScreen
import com.oneroll.app.ui.screens.onboarding.OnboardingScreen
import com.oneroll.app.ui.screens.payment.PaymentFailedScreen
import com.oneroll.app.ui.screens.payment.PaymentPendingScreen
import com.oneroll.app.ui.screens.payment.PaymentSuccessScreen
import com.oneroll.app.ui.screens.payment.PricingScreen
import com.oneroll.app.ui.screens.payment.UpgradeEventScreen
import com.oneroll.app.ui.screens.photoviewer.PhotoViewerScreen
import com.oneroll.app.ui.screens.settings.SettingsScreen
import com.oneroll.app.ui.screens.splash.SplashScreen
import com.oneroll.app.ui.screens.uploadstatus.UploadStatusScreen

@Composable
fun OneRollNavHost(initialJoinCode: String?) {
    val navController = rememberNavController()
    NavHost(navController = navController, startDestination = Routes.Splash) {
            composable(Routes.Splash) {
                SplashScreen { showOnboarding ->
                    val destination = when {
                        !initialJoinCode.isNullOrBlank() -> Routes.join(initialJoinCode)
                        showOnboarding -> Routes.Onboarding
                        else -> Routes.Home
                    }
                    navController.navigate(destination) {
                        popUpTo(Routes.Splash) { inclusive = true }
                    }
                }
            }
            composable(Routes.Onboarding) {
                OnboardingScreen(
                    onCreate = { navController.navigate(Routes.CreateEvent) },
                    onJoin = { navController.navigate(Routes.join()) },
                    onSkip = { navController.navigate(Routes.Home) }
                )
            }
            composable(Routes.Home) {
                HomeScreen(
                    onCreate = { navController.navigate(Routes.CreateEvent) },
                    onJoin = { navController.navigate(Routes.join()) },
                    onOpenEvent = { navController.navigate(Routes.dashboard(it)) },
                    onSettings = { navController.navigate(Routes.Settings) }
                )
            }
            composable(Routes.CreateEvent) {
                CreateEventScreen(
                    onBack = { navController.popBackStack() },
                    onCreated = { navController.navigate(Routes.dashboard(it)) {
                        popUpTo(Routes.Home) { inclusive = false }
                    } },
                    onContinueToPricing = { navController.navigate(Routes.Pricing) }
                )
            }
            composable(Routes.Pricing) {
                PricingScreen(onBack = { navController.popBackStack() })
            }
            composable(
                Routes.Join,
                arguments = listOf(navArgument("code") { type = NavType.StringType; nullable = true; defaultValue = "" })
            ) { backStackEntry ->
                val code = backStackEntry.arguments?.getString("code").orEmpty().ifBlank { null }
                JoinScreen(
                    initialCode = code,
                    onBack = { navController.popBackStack() },
                    onJoined = { navController.navigate(Routes.dashboard(it)) {
                        popUpTo(Routes.Home) { inclusive = false }
                    } },
                    onScanQr = { navController.navigate(Routes.ScanQr) }
                )
            }
            composable(Routes.ScanQr) {
                QrScannerScreen(
                    onBack = { navController.popBackStack() },
                    onCode = { code ->
                        navController.navigate(Routes.join(code)) {
                            popUpTo(Routes.ScanQr) { inclusive = true }
                        }
                    }
                )
            }
            composable(
                Routes.Dashboard,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                EventDashboardScreen(
                    onBack = { navController.navigate(Routes.Home) },
                    onCamera = { navController.navigate(Routes.camera(it)) },
                    onAlbum = { navController.navigate(Routes.album(it)) },
                    onManage = { navController.navigate(Routes.manage(it)) },
                    onUpgrade = { navController.navigate(Routes.upgrade(it)) },
                    onMembers = { navController.navigate(Routes.members(it)) },
                    onUploadStatus = { navController.navigate(Routes.UploadStatus) }
                )
            }
            composable(
                Routes.Camera,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                CameraScreen(onBack = { navController.popBackStack() })
            }
            composable(
                Routes.Album,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                AlbumScreen(
                    onBack = { navController.popBackStack() },
                    onOpenPhoto = { eventId, photoId, storagePath, uploaderName, createdAt ->
                        navController.navigate(Routes.photoViewer(eventId, photoId, storagePath, uploaderName, createdAt))
                    }
                )
            }
            composable(
                Routes.Manage,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                ManageEventScreen(
                    onBack = { navController.popBackStack() },
                    onDeleted = {
                        navController.navigate(Routes.Home) {
                            popUpTo(Routes.Home) { inclusive = true }
                        }
                    }
                )
            }
            composable(
                Routes.Upgrade,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                UpgradeEventScreen(
                    onBack = { navController.popBackStack() },
                    onPaymentPending = { eventId, paymentId ->
                        navController.navigate(Routes.paymentPending(eventId, paymentId))
                    }
                )
            }
            composable(
                Routes.PaymentPending,
                arguments = listOf(
                    navArgument("eventId") { type = NavType.StringType },
                    navArgument("paymentId") { type = NavType.StringType }
                )
            ) {
                PaymentPendingScreen(
                    onBack = { navController.popBackStack() },
                    onSuccess = { eventId ->
                        navController.navigate(Routes.paymentSuccess(eventId)) {
                            popUpTo(Routes.Upgrade) { inclusive = true }
                        }
                    },
                    onFailed = { eventId ->
                        navController.navigate(Routes.paymentFailed(eventId)) {
                            popUpTo(Routes.Upgrade) { inclusive = true }
                        }
                    }
                )
            }
            composable(
                Routes.PaymentSuccess,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                PaymentSuccessScreen(onDone = { navController.popBackStack() })
            }
            composable(
                Routes.PaymentFailed,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                PaymentFailedScreen(onDone = { navController.popBackStack() })
            }
            composable(Routes.Settings) {
                SettingsScreen(onBack = { navController.popBackStack() })
            }
            composable(
                Routes.Members,
                arguments = listOf(navArgument("eventId") { type = NavType.StringType })
            ) {
                MembersScreen(onBack = { navController.popBackStack() })
            }
            composable(
                Routes.PhotoViewer,
                arguments = listOf(
                    navArgument("eventId") { type = NavType.StringType },
                    navArgument("photoId") { type = NavType.StringType },
                    navArgument("storagePath") { type = NavType.StringType },
                    navArgument("uploaderName") { type = NavType.StringType },
                    navArgument("createdAt") { type = NavType.StringType; nullable = true; defaultValue = "" }
                )
            ) { backStackEntry ->
                val storagePath = java.net.URLDecoder.decode(backStackEntry.arguments?.getString("storagePath").orEmpty(), "UTF-8")
                val uploaderName = java.net.URLDecoder.decode(backStackEntry.arguments?.getString("uploaderName").orEmpty(), "UTF-8")
                val createdAt = java.net.URLDecoder.decode(backStackEntry.arguments?.getString("createdAt").orEmpty(), "UTF-8")
                PhotoViewerScreen(
                    storagePath = storagePath,
                    uploaderName = uploaderName,
                    createdAt = createdAt.ifBlank { null },
                    onBack = { navController.popBackStack() }
                )
            }
            composable(Routes.UploadStatus) {
                UploadStatusScreen(onBack = { navController.popBackStack() })
            }
    }
}
