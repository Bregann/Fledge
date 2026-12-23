package com.bregan.fledge.sound

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import java.nio.FloatBuffer

/** The model that knows birds by sound. It takes mono sound at 32 kHz and scores everything it knows from 0 to 1 */
class SoundModel(path: String) : AutoCloseable {
  private val environment = OrtEnvironment.getEnvironment()
  private val session: OrtSession

  init {
    // Two threads keep up easily, and leave the rest of the phone's to the app
    OrtSession.SessionOptions().use { options ->
      options.setIntraOpNumThreads(2)
      session = environment.createSession(path, options)
    }
  }

  /** The scores at the given places in the model's answer */
  fun score(samples: FloatArray, places: IntArray): FloatArray {
    OnnxTensor.createTensor(environment, FloatBuffer.wrap(samples), longArrayOf(1, samples.size.toLong())).use { input ->
      session.run(mapOf("input" to input), setOf("predictions")).use { answer ->
        val scores = (answer.get(0) as OnnxTensor).floatBuffer
        return FloatArray(places.size) { index -> scores.get(places[index]) }
      }
    }
  }

  override fun close() = session.close()
}
