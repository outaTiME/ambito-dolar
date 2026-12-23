//
//  Settings.swift
//  Ámbito Dólar
//
//  Created by outaTiME on 21/12/2026.
//

import SwiftUI

// same keys and values as the app settings, a comma separated list since AppStorage takes no arrays
let excludedRatesKey = "excluded_rates"
let rateOrderKey = "rate_order"
let rateOrderDirectionKey = "rate_order_direction"
let rateTypesKey = "rate_types"
// the markets customization, hidden and manual order only
let excludedMarketsKey = "excluded_markets"
let marketTypesKey = "market_types"

// the orders of the app, with its texts
enum RateOrder: String, CaseIterable {
  case `default`, name, price, change, update, custom

  var displayName: String {
    switch self {
    case .default: "Predeterminado"
    case .name: "Nombre"
    case .price: "Valor"
    case .change: "Variación"
    case .update: "Actualización"
    case .custom: "Manual"
    }
  }
}

enum OrderDirection: String, CaseIterable {
  case asc, desc

  var displayName: String {
    switch self {
    case .asc: "Ascendente"
    case .desc: "Descendente"
    }
  }
}

// every catalog item excluded, left by a payload that drops the only one on, reads as none
func excludedSet(_ raw: String, _ catalog: [RateType]) -> Set<String> {
  let excluded = Set(raw.split(separator: ",").map(String.init))
  return catalog.allSatisfy { excluded.contains($0.id) } ? [] : excluded
}

// the position in the manual order, a rate missing from it goes last
private func manualIndex(_ id: String, _ rateTypes: String) -> Int {
  let manual = rateTypes.split(separator: ",").map(String.init)
  return manual.firstIndex(of: id) ?? manual.count
}

// the catalog in the manual order, what the customize screens list whatever the order shown
func ordered(_ catalog: [RateType], _ rateTypes: String) -> [RateType] {
  catalog.sorted { manualIndex($0.id, rateTypes) < manualIndex($1.id, rateTypes) }
}

// getSortedRates of the app, descending flips the comparison so ties keep their place like orderBy
private func sortedRates(_ rates: [RateValue], order: RateOrder, direction: OrderDirection, rateTypes: String) -> [RateValue] {
  func by<T: Comparable>(_ key: (RateValue) -> T) -> [RateValue] {
    rates.sorted { direction == .desc ? key($0) > key($1) : key($0) < key($1) }
  }
  return switch order {
  case .default: direction == .desc ? rates.reversed() : rates
  case .name: by(\.name)
  case .price: by(\.priceValue)
  case .change: by(\.changeValue)
  case .update: by(\.dateValue)
  case .custom: by { manualIndex($0.id, rateTypes) }
  }
}

// the toggle of one item, the excluded list sorted so the stored value never depends on the tap order
func visibility(_ id: String, _ hidden: Set<String>, _ excluded: Binding<String>) -> Binding<Bool> {
  Binding(
    get: { !hidden.contains(id) },
    set: { excluded.wrappedValue = ($0 ? hidden.subtracting([id]) : hidden.union([id])).sorted().joined(separator: ",") }
  )
}

// the rows a list shows, the hidden ones out and the rest in the order of the settings
func visibleRates(_ catalog: [RateType], _ rates: [String: Any]?, excludedRates: String, valueType: ValueType = .sell, order: RateOrder, direction: OrderDirection, rateTypes: String) -> [RateValue] {
  let excluded = excludedSet(excludedRates, catalog)
  let values = lookupRateValues(rates: rates, rateTypes: catalog.filter { !excluded.contains($0.id) }, valueType: valueType)
  return sortedRates(values, order: order, direction: direction, rateTypes: rateTypes)
}

// the types the payload carries, the only ones the app offers to customize
func available(_ types: [RateType], _ rates: [String: Any]?) -> [RateType] {
  types.filter { rates?[$0.id] != nil }
}
