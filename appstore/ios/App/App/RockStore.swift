import Capacitor
import UIKit

// Keeps rocks and photos as ordinary files that belong to the app, because iPhones may clear a web page's own storage when space runs low.
// The files are in Application Support/Rocks, which iCloud and Finder backups of the phone include.
//   docs/    one small file for each rock, wish and setting
//   photos/  one file for each photo
// Every write goes to a new file first and then replaces the old one, so a crash can't leave half a rock.
@objc(RockStore)
class RockStore: CAPPlugin, CAPBridgedPlugin {
    let identifier = "RockStore"
    let jsName = "RockStore"
    let pluginMethods: [CAPPluginMethod] = ["load", "putDoc", "deleteDoc", "putPhoto", "deletePhoto", "fileChunk", "shareFile"]
        .map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    private let queue = DispatchQueue(label: "rocks.store") // one thing at a time, in order
    private let files = FileManager.default
    private let types = ["jpg": "image/jpeg", "png": "image/png", "webp": "image/webp", "gif": "image/gif"]

    private func folder(_ name: String) throws -> URL {
        let base = try files.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        let url = base.appendingPathComponent("Rocks").appendingPathComponent(name)
        try files.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    private func docFile(_ key: String) throws -> URL {
        var ok = CharacterSet.alphanumerics
        ok.insert(charactersIn: "-_")
        guard !key.isEmpty, let name = key.addingPercentEncoding(withAllowedCharacters: ok) else { throw CocoaError(.fileWriteInvalidFileName) }
        return try folder("docs").appendingPathComponent(name + ".json")
    }

    private func photoFiles(_ id: String) throws -> [URL] {
        guard id.range(of: "^[A-Za-z0-9_-]{1,80}$", options: .regularExpression) != nil else { throw CocoaError(.fileWriteInvalidFileName) }
        let dir = try folder("photos")
        return types.keys.map { dir.appendingPathComponent(id + "." + $0) }
    }

    private func run(_ call: CAPPluginCall, _ work: @escaping () throws -> [String: Any]) {
        queue.async {
            do { call.resolve(try work()) } catch { call.reject("storage", "storage", error) }
        }
    }

    @objc func load(_ call: CAPPluginCall) {
        run(call) {
            var docs: [String: String] = [:], photos: [[String: Any]] = [], unread = 0
            for url in try self.files.contentsOfDirectory(at: self.folder("docs"), includingPropertiesForKeys: nil) where url.pathExtension == "json" {
                // one bad file shouldn't hide the rest. It's left where it is
                if let key = url.deletingPathExtension().lastPathComponent.removingPercentEncoding, let text = try? String(contentsOf: url, encoding: .utf8) { docs[key] = text } else { unread += 1 }
            }
            for url in try self.files.contentsOfDirectory(at: self.folder("photos"), includingPropertiesForKeys: [.fileSizeKey]) {
                guard let type = self.types[url.pathExtension] else { continue }
                photos.append(["id": url.deletingPathExtension().lastPathComponent, "type": type, "path": url.absoluteString,
                               "size": (try? url.resourceValues(forKeys: [.fileSizeKey]))?.fileSize ?? 0])
            }
            return ["docs": docs, "photos": photos, "unread": unread]
        }
    }

    @objc func putDoc(_ call: CAPPluginCall) {
        run(call) {
            guard let key = call.getString("key"), let json = call.getString("json") else { throw CocoaError(.fileWriteUnknown) }
            try Data(json.utf8).write(to: self.docFile(key), options: .atomic)
            return [:]
        }
    }

    @objc func deleteDoc(_ call: CAPPluginCall) {
        run(call) {
            let url = try self.docFile(call.getString("key") ?? "")
            if self.files.fileExists(atPath: url.path) { try self.files.removeItem(at: url) }
            return [:]
        }
    }

    @objc func putPhoto(_ call: CAPPluginCall) {
        run(call) {
            guard let id = call.getString("id"), let data = Data(base64Encoded: call.getString("data") ?? ""), !data.isEmpty else { throw CocoaError(.fileWriteUnknown) }
            let type = call.getString("type") ?? "", ext = self.types.first { $0.value == type }?.key ?? "jpg"
            guard let url = try self.photoFiles(id).first(where: { $0.pathExtension == ext }) else { throw CocoaError(.fileWriteUnknown) }
            try data.write(to: url, options: .atomic)
            return ["path": url.absoluteString]
        }
    }

    @objc func deletePhoto(_ call: CAPPluginCall) {
        run(call) {
            for url in try self.photoFiles(call.getString("id") ?? "") where self.files.fileExists(atPath: url.path) { try self.files.removeItem(at: url) }
            return [:]
        }
    }

    // Backups can be big, so they come over in pieces, and then the Share sheet opens with Save to Files on it
    private func outgoing(_ name: String?) throws -> URL {
        guard let name, name.range(of: "^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$", options: .regularExpression) != nil else { throw CocoaError(.fileWriteInvalidFileName) }
        return files.temporaryDirectory.appendingPathComponent(name)
    }

    @objc func fileChunk(_ call: CAPPluginCall) {
        run(call) {
            let url = try self.outgoing(call.getString("name"))
            guard let data = Data(base64Encoded: call.getString("data") ?? "") else { throw CocoaError(.fileWriteUnknown) }
            if call.getBool("first") == true { try data.write(to: url, options: .atomic); return [:] }
            let file = try FileHandle(forWritingTo: url)
            defer { try? file.close() }
            try file.seekToEnd()
            try file.write(contentsOf: data)
            return [:]
        }
    }

    @objc func shareFile(_ call: CAPPluginCall) {
        guard let url = try? outgoing(call.getString("name")) else { return call.reject("storage", "storage") }
        DispatchQueue.main.async {
            guard let screen = self.bridge?.viewController else { return call.reject("storage", "storage") }
            let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            sheet.completionWithItemsHandler = { _, saved, _, error in
                try? self.files.removeItem(at: url)
                if let error { call.reject("share", "share", error) } else { call.resolve(["saved": saved]) }
            }
            sheet.popoverPresentationController?.sourceView = screen.view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: screen.view.bounds.midX, y: screen.view.bounds.midY, width: 0, height: 0)
            screen.present(sheet, animated: true)
        }
    }
}
