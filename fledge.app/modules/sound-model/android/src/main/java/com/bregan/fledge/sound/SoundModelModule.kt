package com.bregan.fledge.sound

import android.net.Uri
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.typedarray.Float32Array
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

/** Runs the listening model off the app's own threads. See helpers/sounds/native/createSoundEngine.ts */
class SoundModelModule : Module() {
  private val lock = Mutex()
  private var model: SoundModel? = null

  override fun definition() = ModuleDefinition {
    Name("SoundModel")

    AsyncFunction("load") Coroutine { uri: String ->
      val path = requireNotNull(Uri.parse(uri).path)
      withModel {
        model?.close()
        model = SoundModel(path)
      }
    }

    AsyncFunction("score") Coroutine { samples: Float32Array, places: IntArray ->
      val copy = FloatArray(samples.length) { index -> samples[index] }
      withModel { model?.score(copy, places) ?: throw SoundModelNotLoadedException() }
    }

    AsyncFunction("close") Coroutine { ->
      withModel {
        model?.close()
        model = null
      }
    }
  }

  /** One at a time, so it's never closed in the middle of a score */
  private suspend fun <T> withModel(work: () -> T): T = withContext(Dispatchers.Default) { lock.withLock { work() } }
}

private class SoundModelNotLoadedException : CodedException("The listening model hasn't been loaded")
