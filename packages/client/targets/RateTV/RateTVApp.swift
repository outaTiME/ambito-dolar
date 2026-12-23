//
//  RateTVApp.swift
//  Ámbito Dólar
//

import Charts
import RevenueCat
import SwiftUI

// the payloads of the app, the rates with a week of stats and a year of history
private let ratesUri = (Bundle.main.object(forInfoDictionaryKey: "RatesUri") as? String).flatMap(URL.init(string:))
private let historicalRatesUri = (Bundle.main.object(forInfoDictionaryKey: "HistoricalRatesUri") as? String).flatMap(URL.init(string:))
// the 5 minute run of the backend, five times slower with the market closed like getPollInterval
private let pollInterval: TimeInterval = 300
private let tvRatesKey = "tv_rates"
// a monthly series like the dated month of config/kinds.ts, too few points for the short ranges
private let monthlyMarkets: Set<String> = ["inflacion", "inflacion_interanual"]
// the names of the app ladder
private let donationNames = [
  "small_contribution": "Pequeño",
  "medium_contribution": "Mediano",
  "large_contribution": "Grande",
  "extra_large_contribution": "Enorme",
]

private let isoFormatter = ISO8601DateFormatter()
// the ranges start on a market day, never on the device one
private let marketCalendar: Calendar = {
  var calendar = Calendar(identifier: .gregorian)
  calendar.timeZone = TimeZone(identifier: "America/Argentina/Buenos_Aires")!
  return calendar
}()

// a point of a chart, the higher end of a pair like getRateValue of core
struct ChartPoint: Identifiable {
  let date: Date
  let value: Double
  var id: Date { date }
}

private func chartPoints(_ stats: [[Any]]) -> [ChartPoint] {
  stats.compactMap { stat in
    guard stat.count >= 2, let timestamp = stat[0] as? String,
          // parses a year of history far faster than the formatter
          let date = try? Date(timestamp, strategy: .iso8601) else {
      return nil
    }
    let value = (stat[1] as? Double) ?? (stat[1] as? [Double])?.max()
    return value.map { ChartPoint(date: date, value: $0) }
  }
}

// the buy and sell ends like the app card, a single value as it is
func inlineValue(_ rate: RateValue, _ stat: Any?) -> String {
  if let pair = (stat as? [Any])?[1] as? [Double], pair.count == 2 {
    return formatRateCurrency(num: pair[0]) + "–" + formatRateCurrency(num: pair[1])
  }
  return withUnit(rate.id, rate.price)
}

// the units the widgets leave out, the app shows them like MARKETS of config/kinds.ts
private let marketUnits = ["merval": ("", " pts"), "reservas": ("US$", ""), "riesgo_pais": ("", " pb")]

private func withUnit(_ id: String, _ price: String) -> String {
  marketUnits[id].map { $0.0 + price + $0.1 } ?? price
}

// a lone value in the format of its type, the shared formatting of a stat with no change
private func formatValue(_ type: RateType, _ value: Double) -> String? {
  lookupRateValues(rates: [type.id: [isoFormatter.string(from: .now), value, 0.0, value]], rateTypes: [type]).first.map { withUnit(type.id, $0.price) }
}

// what the app detail shows past the stats
struct RateInfo {
  let max: Double?
  let maxDate: String?
  let provider: String?
}

// the app payload parsed once, its last stat in the /fetch shape the shared formatting reads
struct RatesPayload {
  let rates: [String: Any]
  // the week of each type, parsed once for the cards and the detail
  let points: [String: [ChartPoint]]
  let info: [String: RateInfo]
  let isOpen: Bool
  let updatedAt: String?

  init?(_ data: Data) {
    guard let root = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
      return nil
    }
    var points: [String: [ChartPoint]] = [:]
    var info: [String: RateInfo] = [:]
    var latest: [String: Any] = [:]
    for group in ["rates", "markets"] {
      for (type, entry) in root[group] as? [String: Any] ?? [:] {
        guard let fields = entry as? [String: Any], let list = fields["stats"] as? [[Any]], let last = list.last, last.count >= 3 else {
          continue
        }
        points[type] = chartPoints(list)
        info[type] = RateInfo(max: fields["max"] as? Double, maxDate: fields["max_date"] as? String, provider: fields["provider"] as? String)
        // the stat /fetch serves, with the close at index 3
        latest[type] = Array(last.prefix(4))
      }
    }
    let rates = usableRates(latest)
    guard !rates.isEmpty else {
      return nil
    }
    self.rates = rates
    self.points = points
    self.info = info
    isOpen = root["is_open"] as? Bool ?? true
    updatedAt = root["updated_at"] as? String
  }
}

@MainActor
final class RatesModel: ObservableObject {
  @Published var payload = UserDefaults.standard.data(forKey: tvRatesKey).flatMap(RatesPayload.init)
  @Published var failed = false
  // a year of history, asked when a detail leaves its payload range, and again out of it after the rates change
  private var history: [String: [[Any]]]?
  private var historyUpdatedAt: String?
  private var inFlight: Task<Void, Never>?

  // one call at a time, a second caller waits for it like the shared promise of the app
  func refresh() async {
    if let inFlight {
      return await inFlight.value
    }
    let task = Task { await load() }
    inFlight = task
    await task.value
    inFlight = nil
  }

  // a failed call keeps the last payload whatever its age
  private func load() async {
    guard let ratesUri, let (data, response) = try? await URLSession.shared.data(from: ratesUri),
          (response as? HTTPURLResponse)?.statusCode == 200, let fresh = RatesPayload(data) else {
      if payload == nil {
        failed = true
      }
      return
    }
    if failed {
      failed = false
    }
    // processed_at moves every run, so only a new updated_at or market state redraws the app
    guard fresh.updatedAt != payload?.updatedAt || fresh.isOpen != payload?.isOpen else {
      return
    }
    UserDefaults.standard.set(data, forKey: tvRatesKey)
    // animated so the numeric transitions of the cards run, like the watch
    withAnimation {
      payload = fresh
    }
  }

  // nil when the download fails, the next range or rates change asks again
  func historicalPoints(_ type: String) async -> [ChartPoint]? {
    let updatedAt = payload?.updatedAt
    if history == nil || historyUpdatedAt != updatedAt, let historicalRatesUri,
       let (data, response) = try? await URLSession.shared.data(from: historicalRatesUri),
       (response as? HTTPURLResponse)?.statusCode == 200,
       let parsed = (try? JSONSerialization.jsonObject(with: data)) as? [String: [[Any]]],
       // an answer older than rates that landed meanwhile is never kept
       payload?.updatedAt == updatedAt {
      history = parsed
      historyUpdatedAt = updatedAt
    }
    return historyUpdatedAt == updatedAt ? history?[type].map(chartPoints) : nil
  }
}

@main
struct RateTVApp: App {
  init() {
    // the key of the phone app, tvOS joins its App Store record and its offering
    if let apiKey = Bundle.main.object(forInfoDictionaryKey: "RevenueCatApiKey") as? String, !apiKey.isEmpty {
      Purchases.configure(withAPIKey: apiKey)
    }
    // SwiftUI gives the navigation title and the tab bar no font, so FiraGO goes through UIKit
    if let title = UIFont(name: fontName, size: 57), let tab = UIFont(name: fontName, size: 29) {
      UINavigationBar.appearance().titleTextAttributes = [.font: title]
      UITabBarItem.appearance().setTitleTextAttributes([.font: tab], for: .normal)
    }
  }

  var body: some Scene {
    WindowGroup {
      RootView()
    }
  }
}

struct RootView: View {
  @StateObject private var model = RatesModel()
  @Environment(\.scenePhase) private var scenePhase
  @AppStorage(excludedRatesKey) private var excludedRates = ""
  @AppStorage(excludedMarketsKey) private var excludedMarkets = ""
  @AppStorage(rateOrderKey) private var order = RateOrder.default
  @AppStorage(rateOrderDirectionKey) private var direction = OrderDirection.asc
  @AppStorage(rateTypesKey) private var rateTypes = ""
  @AppStorage(marketTypesKey) private var marketTypes = ""

  var body: some View {
    // only the types the payload carries, like the app lists them
    let rateCatalog = available(Helper.getRateTypes(), model.payload?.rates)
    let marketCatalog = available(Helper.getMarketTypes(), model.payload?.rates)
    TabView {
      // a text label only, like the tab bars of the tvOS apps of Apple
      Tab {
        RatesGrid(rows: visibleRates(rateCatalog, model.payload?.rates, excludedRates: excludedRates, order: order, direction: direction, rateTypes: rateTypes))
      } label: {
        Text("Cotizaciones")
      }
      // only when the payload carries markets, like the app hides its tab
      if !marketCatalog.isEmpty {
        Tab {
          // without a saved order the manual one falls back to the core order, like the app
          RatesGrid(rows: visibleRates(marketCatalog, model.payload?.rates, excludedRates: excludedMarkets, order: .custom, direction: .asc, rateTypes: marketTypes))
        } label: {
          Text("Indicadores")
        }
      }
      Tab {
        SettingsView(rateCatalog: rateCatalog, marketCatalog: marketCatalog)
      } label: {
        Text("Ajustes")
      }
    }
    // FiraGO everywhere like the app, the cards set their own sizes
    .font(.custom(fontName, size: 29, relativeTo: .body))
    .environmentObject(model)
    // a tv stays on for hours, so it asks again every interval while it is in front
    .task(id: scenePhase) {
      while scenePhase == .active && !Task.isCancelled {
        await model.refresh()
        let interval = model.payload?.isOpen == false ? pollInterval * 5 : pollInterval
        try? await Task.sleep(for: .seconds(interval))
      }
    }
  }
}

// four cards across so every rate fits one screen, a tv left on the rates needs no scrolling
struct RatesGrid: View {
  let rows: [RateValue]
  @EnvironmentObject private var model: RatesModel
  private let columns = Array(repeating: GridItem(.flexible(), spacing: 40), count: 4)

  var body: some View {
    NavigationStack {
      if rows.isEmpty {
        if model.payload == nil && !model.failed {
          ProgressView()
        } else {
          // the app initial screen offers a retry too, the next poll is minutes away
          ContentUnavailableView {
            Label("Imposible obtener las cotizaciones.", systemImage: "wifi.exclamationmark")
          } actions: {
            Button("Reintentar") {
              Task { await model.refresh() }
            }
          }
        }
      } else {
        ScrollView {
          LazyVGrid(columns: columns, spacing: 56) {
            ForEach(rows) { rate in
              // a card takes the focus, so the remote moves through the grid
              NavigationLink {
                RateDetailView(id: rate.id)
              } label: {
                RateCard(rate: rate, value: inlineValue(rate, model.payload?.rates[rate.id]), points: model.payload?.points[rate.id] ?? [])
              }
              .buttonStyle(.card)
            }
          }
          .padding(.horizontal, 80)
          .padding(.vertical, 60)
        }
      }
    }
  }
}

// the use_relative_dates switch of the app, on by default like there
private let relativeDatesKey = "use_relative_dates"

private let hourFormatter: DateFormatter = {
  let formatter = DateFormatter()
  formatter.dateFormat = "HH:mm"
  return formatter
}()

// not thread safe, relativeDate sets its format on the main actor
private let dayFormatter = DateFormatter()

// the ddd of the moment es locale the app formats with, capitalized like there
private let weekdays = ["Dom.", "Lun.", "Mar.", "Mié.", "Jue.", "Vie.", "Sáb."]

// shortRelative of utilities/Date.ts, a day dated series goes without the time
// a dated series is compared in the device zone, the payload offset only matters away from Argentina
func relativeDate(_ date: Date, dated: Bool, now: Date) -> String {
  let calendar = Calendar.current
  let minutes = Int(now.timeIntervalSince(date) / 60)
  if !dated, minutes < 1 {
    return "Ahora"
  }
  if !dated, minutes < 60 {
    return "Hace \(minutes) min"
  }
  let hour = dated ? "" : " " + hourFormatter.string(from: date)
  if calendar.isDate(date, inSameDayAs: now) {
    return "Hoy" + hour
  }
  if let yesterday = calendar.date(byAdding: .day, value: -1, to: now), calendar.isDate(date, inSameDayAs: yesterday) {
    return "Ayer" + hour
  }
  if now.timeIntervalSince(date) < 7 * 86400 {
    return weekdays[calendar.component(.weekday, from: date) - 1] + hour
  }
  dayFormatter.dateFormat = calendar.isDate(date, equalTo: now, toGranularity: .year) ? "dd/MM" : "dd/MM/yy"
  return dayFormatter.string(from: date)
}

// the card date of the app, relative and ticking every minute or fixed per the setting
struct RateDate: View {
  let rate: RateValue
  @AppStorage(relativeDatesKey) private var relative = true

  var body: some View {
    if relative {
      TimelineView(.everyMinute) { context in
        // a dated series has no time, its fixed date carries none
        Text(relativeDate(Date(timeIntervalSince1970: rate.dateValue / 1000), dated: !rate.date.contains(":"), now: context.date))
      }
    } else {
      Text(rate.date)
        .contentTransition(.numericText(value: rate.dateValue))
    }
  }
}

struct RateCard: View {
  let rate: RateValue
  let value: String
  let points: [ChartPoint]

  var body: some View {
    // the tile of the tvOS market apps, the week small in the corner so the values keep the weight
    VStack(alignment: .leading, spacing: 20) {
      HStack(alignment: .top) {
        Text(rate.name)
          .font(.custom(fontName, size: 32, relativeTo: .headline))
          .minimumScaleFactor(0.8)
        Spacer()
        RateChart(points: points, color: rate.changeColor, axes: false)
          .frame(width: 96, height: 40)
          // the card already reads its values, the line adds nothing to VoiceOver
          .accessibilityHidden(true)
      }
      Text(value)
        .contentTransition(.numericText(value: rate.priceValue))
        .font(.custom(fontName, size: 38, relativeTo: .title3))
        // one size for every card, the scale only guards a longer pair
        .minimumScaleFactor(0.8)
        .accessibilityLabel(value.replacingOccurrences(of: "–", with: " a "))
      HStack(alignment: .firstTextBaseline) {
        RateDate(rate: rate)
          .foregroundStyle(.secondary)
        Spacer()
        Text(rate.change)
          .foregroundStyle(rate.changeColor)
          .contentTransition(.numericText(value: rate.changeValue))
      }
    }
    .padding(24)
    // the small size of the card rows
    .font(.custom(fontName, size: 25, relativeTo: .body))
    // the digits keep their width so the numbers do not shift on an update
    .monospacedDigit()
    .lineLimit(1)
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

struct RateChart: View {
  let points: [ChartPoint]
  let color: Color
  let axes: Bool

  var body: some View {
    let values = points.map(\.value)
    let low = values.min() ?? 0
    let high = values.max() ?? 1
    // a margin so the stroke is never cut at the edges, a flat line gets one of its own like the app
    let pad = high > low ? (high - low) * 0.1 : 0.1
    let floor = low - pad
    Chart(points) { point in
      // the fill of the Stocks app, the color fading under the line
      AreaMark(x: .value("Fecha", point.date), yStart: .value("Base", floor), yEnd: .value("Valor", point.value))
        .foregroundStyle(LinearGradient(colors: [color.opacity(0.35), color.opacity(0)], startPoint: .top, endPoint: .bottom))
        .interpolationMethod(.monotone)
      LineMark(x: .value("Fecha", point.date), y: .value("Valor", point.value))
        .foregroundStyle(color)
        .lineStyle(StrokeStyle(lineWidth: axes ? 4 : 4.5, lineCap: .round, lineJoin: .round))
        .interpolationMethod(.monotone)
      // a line needs two points, the first day of a range shows its only one
      if points.count == 1 {
        PointMark(x: .value("Fecha", point.date), y: .value("Valor", point.value))
          .foregroundStyle(color)
      }
    }
    .chartYScale(domain: floor...(high + pad))
    .chartXAxis {
      if axes {
        AxisMarks(values: .automatic(desiredCount: 4)) {
          // dashed like the x grid of the app chart
          AxisGridLine(stroke: StrokeStyle(lineWidth: 1, dash: [4, 4]))
          AxisValueLabel()
            .font(.custom(fontName, size: 31, relativeTo: .callout))
        }
      }
    }
    .chartYAxis {
      if axes {
        AxisMarks(values: .automatic(desiredCount: 4)) {
          AxisGridLine()
          AxisValueLabel()
            .font(.custom(fontName, size: 31, relativeTo: .callout))
        }
      }
    }
  }
}

// the ranges of the app detail, the first one is the week of the payload
private struct ChartRange: Hashable {
  let label: String
  // what VoiceOver reads, it spells 6D as six D
  let spoken: String
  let months: Int?
  var yearToDate = false
}

private let ranges = [
  ChartRange(label: "6D", spoken: "6 días", months: nil),
  ChartRange(label: "1M", spoken: "1 mes", months: 1),
  ChartRange(label: "3M", spoken: "3 meses", months: 3),
  ChartRange(label: "6M", spoken: "6 meses", months: 6),
  ChartRange(label: "Año", spoken: "Año en curso", months: nil, yearToDate: true),
  ChartRange(label: "1A", spoken: "1 año", months: 12),
]
// a monthly series, the payload already spans six months like MONTHLY_RANGES of the app
private let monthlyRanges = [ranges[3], ranges[5]]

struct RateDetailView: View {
  let id: String
  @EnvironmentObject private var model: RatesModel
  @Environment(\.dismiss) private var dismiss
  @AppStorage(excludedRatesKey) private var excludedRates = ""
  @AppStorage(excludedMarketsKey) private var excludedMarkets = ""
  // the first one is the stats of the payload, the rest need the history
  private let options: [ChartRange]
  @State private var range: ChartRange
  @State private var history: [ChartPoint]?
  // the last download failed, the next range or a rates change asks again
  @State private var failed = false

  init(id: String) {
    self.id = id
    options = monthlyMarkets.contains(id) ? monthlyRanges : ranges
    _range = State(initialValue: options[0])
  }

  var body: some View {
    let type = (Helper.getRateTypes() + Helper.getMarketTypes()).first { $0.id == id }
    let stat = model.payload?.rates[id] as? [Any]
    let rate = type.flatMap { lookupRateValues(rates: model.payload?.rates, rateTypes: [$0]).first }
    // the chart and its range on the leading side, the data of the app detail in a list on the other
    HStack(alignment: .top, spacing: 60) {
      if let type, let rate {
        VStack(alignment: .leading, spacing: 32) {
          VStack(alignment: .leading, spacing: 8) {
            Text(type.displayString)
              .font(.custom(fontName, size: 57, relativeTo: .title2))
            Text(inlineValue(rate, stat))
              .contentTransition(.numericText(value: rate.priceValue))
              .font(.custom(fontName, size: 76, relativeTo: .title))
            HStack(alignment: .firstTextBaseline) {
              Text(rate.change)
                .foregroundStyle(rate.changeColor)
                .contentTransition(.numericText(value: rate.changeValue))
              Spacer()
              RateDate(rate: rate)
                .foregroundStyle(.secondary)
            }
            .font(.custom(fontName, size: 38, relativeTo: .headline))
          }
          .monospacedDigit()
          // nothing in it takes the focus, so VoiceOver reads it as one element
          .accessibilityElement(children: .combine)
          Picker("Rango", selection: $range) {
            ForEach(options, id: \.self) { option in
              Text(option.label)
                .accessibilityLabel(option.spoken)
            }
          }
          .pickerStyle(.segmented)
          let points = points(range)
          if !points.isEmpty {
            RateChart(points: points, color: rate.changeColor, axes: true)
          } else if range != options[0] && history == nil && !failed {
            ProgressView()
              .frame(maxWidth: .infinity, maxHeight: .infinity)
          } else {
            ContentUnavailableView("Imposible obtener los datos del periodo seleccionado.", systemImage: "wifi.exclamationmark")
          }
        }
        .frame(maxWidth: .infinity)
        RateFacts(type: type, rate: rate, stat: stat, info: model.payload?.info[id])
          .frame(width: 720)
      }
    }
    .padding(.horizontal, 80)
    .padding(.vertical, 60)
    // a type the payload drops or the settings hide leaves the detail, like the app
    .onChange(of: rate == nil || excludedSet(excludedRates, available(Helper.getRateTypes(), model.payload?.rates)).union(excludedSet(excludedMarkets, available(Helper.getMarketTypes(), model.payload?.rates))).contains(id), initial: true) { _, gone in
      if gone {
        dismiss()
      }
    }
    // the focus moves the segments, so only leaving the payload range or a rates change asks again
    // a failed download asks again on the next range, like the app
    .task(id: "\(range == options[0]) \(model.payload?.updatedAt ?? "") \(failed ? range.label : "")") {
      // failed clears only on an answer, clearing it here would change the id and loop
      guard range != options[0] else {
        return
      }
      let fresh = await model.historicalPoints(id)
      guard !Task.isCancelled else {
        return
      }
      // a failed refresh keeps the history drawn
      if let fresh {
        history = fresh
      }
      failed = history == nil
    }
  }

  // the payload stats for the first range, the history alone for a longer one, like the app
  private func points(_ range: ChartRange) -> [ChartPoint] {
    let week = model.payload?.points[id] ?? []
    guard range != options[0] else {
      return week
    }
    // no history draws nothing, the week under a longer range would read as that range
    guard let history, let last = history.last?.date else {
      return []
    }
    let from: Date
    if range.yearToDate {
      from = marketCalendar.dateInterval(of: .year, for: last)?.start ?? last
    } else if range.months == 12 {
      // the whole history file like the 1A of the app
      from = .distantPast
    } else {
      let start = marketCalendar.date(byAdding: .month, value: -(range.months ?? 0), to: last) ?? last
      from = marketCalendar.startOfDay(for: start)
    }
    return history.filter { $0.date >= from }
  }
}

// the sections under the chart of the app detail, the spreads take the focus so the list scrolls
private struct RateFacts: View {
  let type: RateType
  let rate: RateValue
  let stat: [Any]?
  let info: RateInfo?
  @EnvironmentObject private var model: RatesModel
  @AppStorage(excludedRatesKey) private var excludedRates = ""
  @AppStorage(rateOrderKey) private var order = RateOrder.default
  @AppStorage(rateOrderDirectionKey) private var direction = OrderDirection.asc
  @AppStorage(rateTypesKey) private var rateTypes = ""

  var body: some View {
    let isRate = Helper.getRateTypes().contains { $0.id == type.id }
    let value = stat.map(sellValue) ?? 0
    let close = (stat?.count ?? 0) > 3 ? stat?[3] as? Double : nil
    List {
      Section(title: isRate ? "Resumen de jornada" : "Resumen") {
        // the difference rounded to cents like getRateChange, a market at its own digits
        LabeledContent("Variación", value: isRate ? close.map { formatRateChange(num: roundHalfUp((value - $0) * 100) / 100, symbol: false) } ?? "" : formatMarketDiff(type.id, rate.changeValue))
        if let close, let text = formatValue(type, close) {
          LabeledContent(isRate ? "Cierre anterior" : "Valor anterior", value: text)
        }
      }
      if let max = info?.max, let date = info?.maxDate, let text = formatValue(type, max) {
        // the date inside the row like the app, at the small size so the row grows the least
        Section {
          LabeledContent {
            Text(text)
          } label: {
            Text("Máximo histórico")
            Text(maxDateText(date))
              .font(.custom(fontName, size: 23, relativeTo: .caption2))
          }
        }
      }
      if isRate {
        let spreads = spreads(value)
        if !spreads.isEmpty {
          Section(title: "Brechas") {
            ForEach(spreads, id: \.type.id) { spread in
              // the app rows do not navigate, a button only takes the focus so the list scrolls to Fuente
              Button {} label: {
                // the columns of the app spread rows, one line each
                HStack {
                  Text(spread.type.displayString)
                    .frame(maxWidth: .infinity, alignment: .leading)
                  Text(spread.diff)
                    .foregroundStyle(.secondary)
                    .frame(width: 170, alignment: .trailing)
                  Text(spread.percent)
                    .foregroundStyle(getChangeColor(num: spread.change))
                    .frame(width: 190, alignment: .trailing)
                }
                .lineLimit(1)
                .minimumScaleFactor(0.7)
                .monospacedDigit()
              }
            }
          }
        }
      }
      if let provider = info?.provider {
        Section(title: "Fuente") {
          Text(provider)
        }
      }
    }
    .listStyle(.grouped)
  }

  // the other visible rates against this one in the order of the list like the app, the change truncated as getNumber does
  private func spreads(_ value: Double) -> [(type: RateType, diff: String, percent: String, change: Double)] {
    let rates = model.payload?.rates
    let rows = visibleRates(available(Helper.getRateTypes(), rates), rates, excludedRates: excludedRates, order: order, direction: direction, rateTypes: rateTypes)
    return rows.compactMap { row in
      guard row.id != type.id, let other = Helper.getRateTypes().first(where: { $0.id == row.id }),
            let otherStat = rates?[row.id] as? [Any] else {
        return nil
      }
      let otherValue = sellValue(otherStat)
      guard otherValue > 0 else {
        return nil
      }
      let change = getNumber((value / otherValue - 1) * 100)
      return (other, formatRateChange(num: roundHalfUp((value - otherValue) * 100) / 100, symbol: false), formatRateChange(num: change, percent: true), change)
    }
  }
}

// a dated series keeps the day it carries, an intraday one adds its time in the device zone like the app
private func maxDateText(_ timestamp: String) -> String {
  let dated = timestamp.contains("T00:00:00")
  guard let date = isoFormatter.date(from: dated ? String(timestamp.prefix(10)) + "T12:00:00Z" : timestamp) else {
    return ""
  }
  var style = Date.FormatStyle(locale: Locale(identifier: "es-AR"), timeZone: dated ? .gmt : .autoupdatingCurrent)
    .weekday(.abbreviated).day().month(.abbreviated).year()
  if !dated {
    style = style.hour(.defaultDigits(amPM: .omitted)).minute()
  }
  return date.formatted(style)
}

// the higher end of a pair like getRateValue of core
private func sellValue(_ stat: [Any]) -> Double {
  (stat[1] as? Double) ?? (stat[1] as? [Double])?.max() ?? 0
}

// a list header keeps its own font, so FiraGO goes on each one like the rest of the app
private func sectionTitle(_ title: String) -> Text {
  Text(title)
    .font(.custom(fontName, size: 29, relativeTo: .headline))
}

// a list footer keeps its own font too
private func sectionNote(_ note: String) -> Text {
  Text(note)
    .font(.custom(fontName, size: 25, relativeTo: .footnote))
}

extension Section where Parent == Text, Content: View, Footer == EmptyView {
  fileprivate init(title: String, @ViewBuilder content: () -> Content) {
    self.init(content: content) {
      sectionTitle(title)
    }
  }
}

// the groups of the app settings, General with what is shown and the support one with the donation
struct SettingsView: View {
  let rateCatalog: [RateType]
  let marketCatalog: [RateType]
  @EnvironmentObject private var model: RatesModel
  @AppStorage(relativeDatesKey) private var relativeDates = true
  @AppStorage(excludedRatesKey) private var excludedRates = ""
  @AppStorage(excludedMarketsKey) private var excludedMarkets = ""
  @AppStorage(rateTypesKey) private var rateTypes = ""
  @AppStorage(marketTypesKey) private var marketTypes = ""

  var body: some View {
    let updatedAt = model.payload?.updatedAt.flatMap(isoFormatter.date(from:))
    NavigationStack {
      List {
        Section {
          NavigationLink("Cotizaciones") {
            CustomizeView(title: "Cotizaciones", catalog: rateCatalog, excluded: $excludedRates, types: $rateTypes, rates: true)
          }
          if !marketCatalog.isEmpty {
            NavigationLink("Indicadores") {
              CustomizeView(title: "Indicadores", catalog: marketCatalog, excluded: $excludedMarkets, types: $marketTypes, rates: false)
            }
          }
          // a plain row like the customize lists, a tvOS toggle row is taller than the rest
          Button {
            relativeDates.toggle()
          } label: {
            LabeledContent("Fechas relativas", value: relativeDates ? "Activado" : "Desactivado")
          }
        } header: {
          sectionTitle("General")
        } footer: {
          if let updatedAt {
            sectionNote("Los datos se actualizan automáticamente durante la jornada. Última actualización: \(updatedAt.formatted(date: .abbreviated, time: .shortened))")
          }
        }
        Section {
          NavigationLink("Donar") {
            DonateView()
          }
          LabeledContent("Versión", value: Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "")
        } header: {
          sectionTitle("Soporte y difusión")
        } footer: {
          sectionNote("Tu aporte es fundamental para el mantenimiento y desarrollo continuo de esta aplicación.")
        }
      }
      .settingsPage()
    }
  }
}

extension View {
  // the layout of the tvOS settings, the app icon on the leading half and the grouped list on the other
  fileprivate func settingsPage() -> some View {
    HStack(spacing: 0) {
      Image("Logo")
        .resizable()
        .scaledToFit()
        .clipShape(.rect(cornerRadius: 80, style: .continuous))
        .frame(width: 480)
        .frame(maxWidth: .infinity)
        .accessibilityHidden(true)
      listStyle(.grouped)
        .frame(maxWidth: .infinity)
        // tvOS lists draw past their frame for the focus, so the rows would pass under the title
        .clipped()
    }
  }
}

// the customize screen of the app, the order on top, the items in the manual order and Restablecer
// the markets take the manual order only, like the app
private struct CustomizeView: View {
  let title: String
  let catalog: [RateType]
  @Binding var excluded: String
  @Binding var types: String
  let rates: Bool
  @AppStorage(rateOrderKey) private var order = RateOrder.default
  @AppStorage(rateOrderDirectionKey) private var direction = OrderDirection.asc
  @State private var moving: String?
  @FocusState private var focused: String?

  var body: some View {
    let sorted = ordered(catalog, types)
    let hidden = excludedSet(excluded, catalog)
    let on = catalog.filter { !hidden.contains($0.id) }.map(\.id)
    List {
      if rates {
        Section {
          NavigationLink {
            RateOrderView()
          } label: {
            LabeledContent("Orden", value: order.displayName)
          }
        }
      }
      Section {
        ForEach(sorted) { type in
          let visible = visibility(type.id, hidden, $excluded)
          let picked = moving == type.id
          // two buttons per row like the Infuse reorder, the item shows or hides and the grip moves it
          HStack(spacing: 24) {
            Button {
              visible.wrappedValue.toggle()
            } label: {
              LabeledContent(type.displayString) {
                // the gray value of a settings row, the style sets the label color
                Text(visible.wrappedValue ? "Activado" : "Desactivado").foregroundStyle(.secondary)
              }
            }
            // the last one on stays on, so a tab is never emptied by hand
            .disabled(moving != nil || on == [type.id])
            // a click picks the row up, up and down move it and a click drops it
            Button {
              moving = picked ? nil : type.id
            } label: {
              Image(systemName: picked ? "arrow.up.arrow.down" : "line.3.horizontal")
            }
            .focused($focused, equals: type.id)
            // the other grips take no focus while one is picked, so up and down move it instead of the focus
            .disabled(moving != nil && !picked)
            .accessibilityLabel("Mover \(type.displayString)")
          }
          // each button takes its own focus with the look of a settings row, a list row merges its buttons
          .buttonStyle(RowButtonStyle())
          .listRowBackground(Color.clear)
          .listRowInsets(EdgeInsets())
        }
      } header: {
        sectionTitle("Orden y visualización")
      } footer: {
        sectionNote("Usá el botón de la derecha de cada elemento para cambiar su orden.")
      }
      Section {
        Button("Restablecer") {
          excluded = ""
          types = ""
          if rates {
            order = .default
            direction = .asc
          }
        }
        .disabled(moving != nil)
      }
    }
    .onMoveCommand { command in
      guard let id = moving, let from = sorted.firstIndex(where: { $0.id == id }) else {
        return
      }
      let to = command == .up ? from - 1 : command == .down ? from + 1 : from
      guard to != from, sorted.indices.contains(to) else {
        return
      }
      var ids = sorted.map(\.id)
      ids.swapAt(from, to)
      types = ids.joined(separator: ",")
      // a move leaves the order manual and ascending like the app
      if rates {
        order = .custom
        direction = .asc
      }
      // the focus stays on the row it moves, not on its old place
      focused = id
    }
    // Menu drops a picked row first, a second one goes back
    .onExitCommand(perform: moving == nil ? nil : { moving = nil })
    // a picked row keeps the focus, up from the first one would take it to the tab bar
    .onChange(of: focused) {
      if focused == nil, let moving {
        focused = moving
      }
    }
    .settingsPage()
    .navigationTitle(title)
  }
}

// the focused look of a tvOS settings row for a button that is not the whole row
private struct RowButtonStyle: ButtonStyle {
  func makeBody(configuration: ButtonStyleConfiguration) -> some View {
    RowButton(configuration: configuration)
  }
}

private struct RowButton: View {
  let configuration: ButtonStyleConfiguration
  @Environment(\.isFocused) private var focused
  @Environment(\.isEnabled) private var enabled

  var body: some View {
    configuration.label
      .padding(.horizontal, 24)
      .frame(minHeight: 66)
      .foregroundStyle(focused ? .black : .primary)
      .background(focused ? .white : .white.opacity(0.08), in: .rect(cornerRadius: 30, style: .continuous))
      .opacity(enabled || focused ? 1 : 0.5)
      .scaleEffect(focused ? 1.02 : 1)
      .shadow(color: .black.opacity(focused ? 0.3 : 0), radius: 12, y: 8)
      .animation(.easeOut(duration: 0.15), value: focused)
  }
}

// formatProductPrice of the app, the four currencies it formats and the store string for the rest
private func formatProductPrice(_ product: StoreProduct) -> String {
  let prefixes = ["ARS": "$", "USD": "US$", "EUR": "€", "BRL": "R$"]
  guard let code = product.currencyCode, let prefix = prefixes[code] else {
    return product.localizedPriceString
  }
  return prefix + formatRateCurrency(num: (product.price as NSDecimalNumber).doubleValue)
}

// the ladder of the current offering, the same catalog the app reads from RevenueCat
struct DonateView: View {
  @State private var packages: [Package]?
  @State private var buying = false
  @State private var failed = false
  @Environment(\.dismiss) private var dismiss

  var body: some View {
    List {
      if let packages, !packages.isEmpty {
        Section {
          ForEach(packages, id: \.identifier) { package in
            Button {
              // set before the task so a second press never starts another purchase
              buying = true
              Task { await buy(package) }
            } label: {
              LabeledContent(
                donationNames[package.storeProduct.productIdentifier] ?? package.storeProduct.localizedTitle,
                value: formatProductPrice(package.storeProduct)
              )
            }
            .disabled(buying)
          }
        } header: {
          sectionTitle("Elegí tu aporte")
        } footer: {
          sectionNote("Cada aporte se hace una sola vez y podés repetirlo cuantas veces quieras.")
        }
      } else if packages != nil {
        ContentUnavailableView("No se pudieron cargar las donaciones, verificá tu conexión e intentá nuevamente.", systemImage: "wifi.exclamationmark")
      } else {
        ProgressView()
      }
    }
    .settingsPage()
    .navigationTitle("Donar")
    .alert("Imposible completar la operación seleccionada.", isPresented: $failed) {
      Button("Aceptar") {}
    }
    .task {
      guard Purchases.isConfigured else {
        packages = []
        return
      }
      let offering = try? await Purchases.shared.offerings().current
      packages = (offering?.availablePackages ?? []).sorted { $0.storeProduct.price < $1.storeProduct.price }
    }
  }

  private func buy(_ package: Package) async {
    defer { buying = false }
    // RevenueCat finishes the transaction, a cancel or a pending approval stays on the list like the app
    do {
      let result = try await Purchases.shared.purchase(package: package)
      if !result.userCancelled {
        dismiss()
      }
    } catch let error as ErrorCode where error == .purchaseCancelledError || error == .paymentPendingError {
    } catch {
      failed = true
    }
  }
}

// the app rate order screen, the criteria and the direction
// a checkmark row per option like the tvOS settings, a Picker on tvOS is segmented or an untitled full width list
private struct RateOrderView: View {
  @AppStorage(rateOrderKey) private var order = RateOrder.default
  @AppStorage(rateOrderDirectionKey) private var direction = OrderDirection.asc

  var body: some View {
    List {
      Section(title: "Orden") {
        ForEach(RateOrder.allCases, id: \.self) { option in
          checkRow(option.displayName, selected: order == option) { order = option }
        }
      }
      Section(title: "Dirección") {
        ForEach(OrderDirection.allCases, id: \.self) { option in
          checkRow(option.displayName, selected: direction == option) { direction = option }
        }
      }
    }
    .settingsPage()
    .navigationTitle("Orden")
  }

  private func checkRow(_ title: String, selected: Bool, action: @escaping () -> Void) -> some View {
    Button(action: action) {
      HStack {
        Text(title)
        Spacer()
        if selected {
          Image(systemName: "checkmark")
        }
      }
    }
    .accessibilityAddTraits(selected ? .isSelected : [])
  }
}
