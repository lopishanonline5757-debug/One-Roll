package com.oneroll.app.ui.screens.camera

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.LoadingView
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.utils.ResultState
import java.io.File
import java.util.concurrent.Executor

@Composable
fun CameraScreen(onBack: () -> Unit, viewModel: CameraViewModel = hiltViewModel()) {
    val context = LocalContext.current
    var granted by remember {
        mutableStateOf(ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED)
    }
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted = it }
    LaunchedEffect(Unit) { if (!granted) launcher.launch(Manifest.permission.CAMERA) }

    val uploadState by viewModel.uploadState.collectAsState()
    var previewFile by remember { mutableStateOf<File?>(null) }

    LaunchedEffect(uploadState) {
        if (uploadState is ResultState.Success) onBack()
    }

    if (!granted) {
        Column(Modifier.fillMaxSize().padding(24.dp), verticalArrangement = Arrangement.Center) {
            Text("Camera permission is required to capture this roll.")
            OneRollButton("Allow camera") { launcher.launch(Manifest.permission.CAMERA) }
        }
        return
    }

    when {
        uploadState is ResultState.Loading -> LoadingView("Uploading photo")
        previewFile != null -> PhotoPreview(
            file = previewFile!!,
            onRetake = { previewFile = null },
            onUpload = { viewModel.upload(previewFile!!) },
            error = (uploadState as? ResultState.Error)?.message
        )
        else -> CameraPreview(
            onCapture = { previewFile = it },
            onBack = onBack,
            context = context,
            executor = ContextCompat.getMainExecutor(context)
        )
    }
}

@Composable
private fun PhotoPreview(file: File, onRetake: () -> Unit, onUpload: () -> Unit, error: String?) {
    val bitmap = remember(file) { BitmapFactory.decodeFile(file.absolutePath) }
    Column(
        Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Preview", style = MaterialTheme.typography.headlineMedium)
        if (bitmap != null) {
            Image(
                bitmap = bitmap.asImageBitmap(),
                contentDescription = "Captured photo preview",
                modifier = Modifier.weight(1f).fillMaxSize(),
                contentScale = ContentScale.Fit
            )
        }
        if (error != null) Text(error, color = MaterialTheme.colorScheme.error)
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            OneRollOutlinedButton("Retake", onRetake, modifier = Modifier.weight(1f))
            OneRollButton("Upload", onUpload, modifier = Modifier.weight(1f))
        }
    }
}

@Composable
private fun CameraPreview(onCapture: (File) -> Unit, onBack: () -> Unit, context: Context, executor: Executor) {
    val lifecycleOwner = LocalLifecycleOwner.current
    val imageCapture = remember {
        ImageCapture.Builder().setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY).build()
    }
    val previewView = remember { PreviewView(context) }
    DisposableEffect(lifecycleOwner) {
        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        cameraProviderFuture.addListener({
            val provider = cameraProviderFuture.get()
            val preview = Preview.Builder().build().also { it.setSurfaceProvider(previewView.surfaceProvider) }
            provider.unbindAll()
            provider.bindToLifecycle(lifecycleOwner, CameraSelector.DEFAULT_BACK_CAMERA, preview, imageCapture)
        }, executor)
        onDispose { runCatching { cameraProviderFuture.get().unbindAll() } }
    }
    Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        AndroidView({ previewView }, modifier = Modifier.fillMaxSize())
        Button(onClick = onBack, modifier = Modifier.align(Alignment.TopStart).padding(18.dp)) { Text("Back") }
        Button(
            onClick = {
                val file = File(context.cacheDir, "oneroll-${System.currentTimeMillis()}.jpg")
                val options = ImageCapture.OutputFileOptions.Builder(file).build()
                imageCapture.takePicture(options, executor, object : ImageCapture.OnImageSavedCallback {
                    override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) = onCapture(file)
                    override fun onError(exception: ImageCaptureException) = Unit
                })
            },
            modifier = Modifier.align(Alignment.BottomCenter).padding(28.dp).size(76.dp),
            shape = CircleShape
        ) { Text("") }
    }
}
