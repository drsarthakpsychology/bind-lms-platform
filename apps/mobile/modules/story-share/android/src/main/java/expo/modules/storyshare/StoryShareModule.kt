package expo.modules.storyshare

import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Hands a share image straight to Instagram.
 * - With a Facebook app id (Instagram asks for one): opens Instagram's Story
 *   editor with the image (com.instagram.share.ADD_TO_STORY).
 * - Without one, or when that screen is missing: sends the image to Instagram,
 *   which asks Story, Feed or Chats.
 * Returns "story", "instagram" or "missing" (Instagram not on the phone or
 * nothing could open). The image comes as a content:// link the app can grant.
 */
class StoryShareModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("StoryShare")

    AsyncFunction<Boolean>("hasInstagram") {
      val pm = appContext.reactContext?.packageManager ?: return@AsyncFunction false
      installed(pm)
    }

    AsyncFunction("shareToInstagram") { contentUri: String, appId: String? ->
      val activity = appContext.currentActivity ?: return@AsyncFunction "missing"
      val pm = activity.packageManager
      if (!installed(pm)) return@AsyncFunction "missing"
      val uri = Uri.parse(contentUri)
      activity.grantUriPermission(IG, uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)

      if (!appId.isNullOrBlank()) {
        val story = Intent("com.instagram.share.ADD_TO_STORY").apply {
          setDataAndType(uri, "image/png")
          setPackage(IG)
          putExtra("source_application", appId)
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        if (story.resolveActivity(pm) != null) {
          try {
            activity.startActivity(story)
            return@AsyncFunction "story"
          } catch (_: Exception) {
            // Falls through to the plain send below.
          }
        }
      }

      val send = Intent(Intent.ACTION_SEND).apply {
        type = "image/png"
        putExtra(Intent.EXTRA_STREAM, uri)
        setPackage(IG)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      if (send.resolveActivity(pm) == null) return@AsyncFunction "missing"
      try {
        activity.startActivity(send)
        "instagram"
      } catch (_: Exception) {
        "missing"
      }
    }.runOnQueue(Queues.MAIN)
  }

  private fun installed(pm: PackageManager): Boolean =
    try {
      pm.getPackageInfo(IG, 0)
      true
    } catch (_: PackageManager.NameNotFoundException) {
      false
    }

  companion object {
    private const val IG = "com.instagram.android"
  }
}
