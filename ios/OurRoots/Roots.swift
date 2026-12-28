import SwiftUI
import SafariServices

private let archive = URL(string: "https://dkawjr.github.io/family/")!
private let notes = URL(string: "https://family-archive-notes.dkawjr.chatgpt.site/")!
private let green = Color(red: 0.07, green: 0.25, blue: 0.22)
private let cream = Color(red: 1, green: 0.98, blue: 0.94)

struct Person: Codable, Identifiable, Hashable {
    let id, name, role, branch, bio: String
    let kin: [String]
    var link: URL { URL(string: "#person-" + id, relativeTo: archive)!.absoluteURL }
}

@MainActor final class Family: ObservableObject {
    @Published private(set) var people: [Person] = []
    @Published var offline = false
    private let cache = URL.cachesDirectory.appending(path: "people.json")
    init() {
        for url in [cache, Bundle.main.url(forResource: "people", withExtension: "json")].compactMap({ $0 }) {
            if let data = try? Data(contentsOf: url), let rows = Self.decode(data) {
                people = rows
                break
            }
        }
    }
    static func decode(_ data: Data) -> [Person]? {
        guard let rows = try? JSONDecoder().decode([Person].self, from: data), !rows.isEmpty else { return nil }
        let ids = Set(rows.map(\.id))
        guard ids.count == rows.count, rows.allSatisfy({ !$0.name.isEmpty && ids.isSuperset(of: $0.kin) }) else { return nil }
        return rows.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
    }
    func refresh() async {
        do {
            let req = URLRequest(url: archive.appending(path: "people.json"),
                                 cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
            let (data, response) = try await URLSession.shared.data(for: req)
            guard (response as? HTTPURLResponse)?.statusCode == 200, let rows = Self.decode(data)
            else { throw URLError(.cannotParseResponse) }
            try Task.checkCancellation()
            people = rows
            offline = false
            try? data.write(to: cache, options: .atomic)
        } catch { if !Task.isCancelled { offline = true } }
    }
}

struct Page: Identifiable {
    let url: URL
    var id: URL { url }
}
struct Reader: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController {
        SFSafariViewController(url: url)
    }
    func updateUIViewController(_ controller: SFSafariViewController, context: Context) {}
}

struct Relative: View {
    let person: Person
    var body: some View {
        HStack(spacing: 14) {
            Text(person.name.prefix(1)).font(.system(.title2, design: .serif))
                .frame(width: 44, height: 44).background(green, in: Circle()).foregroundStyle(cream)
            VStack(alignment: .leading, spacing: 4) {
                Text(person.name).font(.headline)
                Text(person.role).font(.subheadline).foregroundStyle(.secondary)
            }
        }.padding(.vertical, 4)
    }
}

struct Profile: View {
    let id: String
    @EnvironmentObject var family: Family
    @State private var page: Page?
    var body: some View {
        List {
            if let p = family.people.first(where: { $0.id == id }) {
                Section {
                    Text(p.role).font(.headline).foregroundStyle(.secondary)
                    Text(p.name).font(.system(.largeTitle, design: .serif)).bold()
                    Text(p.bio).lineSpacing(5).textSelection(.enabled)
                    Button { page = Page(url: p.link) } label: { Label("Stories and corrections", systemImage: "book") }
                    ShareLink(item: p.link) { Label("Share this profile", systemImage: "square.and.arrow.up") }
                }
                Section("Family connections") {
                    ForEach(p.kin.compactMap { key in family.people.first { $0.id == key } }) { child in
                        NavigationLink(value: child.id) { Relative(person: child) }
                    }
                }
            } else { Text("This profile has changed. Return to the family list.") }
        }.navigationBarTitleDisplayMode(.inline).sheet(item: $page) { Reader(url: $0.url) }
    }
}

struct Directory: View {
    @EnvironmentObject var family: Family
    @State private var query = ""
    @State private var page: Page?
    var body: some View {
        NavigationStack {
            List {
                if query.isEmpty {
                    Section {
                        Button { page = Page(url: archive) } label: {
                            VStack(alignment: .leading, spacing: 10) {
                                Image(systemName: "leaf.fill").font(.title)
                                Text("Williams & Simmons").font(.system(.title, design: .serif))
                                Label("Explore the family tree", systemImage: "arrow.up.right")
                            }.frame(maxWidth: .infinity, alignment: .leading).padding(.vertical).foregroundStyle(cream)
                        }.listRowBackground(green)
                        Button { page = Page(url: URL(string: "#cool-lore", relativeTo: archive)!.absoluteURL) } label: { Label("Cool Lore", systemImage: "clock.arrow.circlepath") }
                        Button { page = Page(url: URL(string: "#notebooks", relativeTo: archive)!.absoluteURL) } label: { Label("Research guides", systemImage: "books.vertical") }
                        Button { page = Page(url: notes) } label: { Label("Share a memory", systemImage: "bubble.left.and.bubble.right") }
                    }
                }
                if family.offline { Text("Showing saved profiles. Pull down to try again.").font(.footnote) }
                let matches = family.people.filter { query.isEmpty || ($0.name + " " + $0.role + " " + $0.bio).localizedCaseInsensitiveContains(query) }
                Section("Family · " + String(matches.count)) {
                    if matches.isEmpty { Text("No matches. Try a first name or place.") }
                    ForEach(matches) { person in
                        NavigationLink(value: person.id) { Relative(person: person) }
                    }
                }
            }
            .refreshable { await family.refresh() }
            .navigationTitle("Our Roots")
            .navigationDestination(for: String.self) { Profile(id: $0) }
            .searchable(text: $query, prompt: "Name, place or memory")
            .sheet(item: $page) { Reader(url: $0.url) }
        }
    }
}
@main struct RootsApp: App {
    @StateObject private var family = Family()
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            Directory().environmentObject(family)
                .task(id: phase) { if phase == .active { await family.refresh() } }
        }
    }
}
