import ExpoModulesCore
import UIKit

/// iPhone: which way the phone is held, even while the app keeps the screen on one side.
/// The lecture player uses it to leave full screen when the phone is held upright again.
/// Sends "onTilt" on each change. Flat on a table, or not known, sends nothing.
public class SystemBarsModule: Module {
  private var observer: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("SystemBars")
    Events("onTilt")

    AsyncFunction("startTilt") { () -> Bool in
      self.stop()
      UIDevice.current.beginGeneratingDeviceOrientationNotifications()
      self.observer = NotificationCenter.default.addObserver(forName: UIDevice.orientationDidChangeNotification, object: nil, queue: .main) { [weak self] _ in
        self?.tell()
      }
      self.tell()
      return true
    }.runOnQueue(.main)

    AsyncFunction("stopTilt") { () -> Void in
      self.stop()
    }.runOnQueue(.main)
  }

  private func tell() {
    let held = UIDevice.current.orientation
    if held.isLandscape {
      sendEvent("onTilt", ["landscape": true])
    } else if held == .portrait {
      sendEvent("onTilt", ["landscape": false])
    }
  }

  private func stop() {
    guard let o = observer else { return }
    NotificationCenter.default.removeObserver(o)
    observer = nil
    UIDevice.current.endGeneratingDeviceOrientationNotifications()
  }
}
