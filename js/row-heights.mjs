// Fenwick tree of corrections to a common estimate. Updating a measurement
// and translating either way between pixels and row numbers are O(log n).
export function rowHeights(length, estimate) {
  const sums = new Float64Array(length + 1)
  const measured = new Float64Array(length)
  const firstBit = length ? 2 ** Math.floor(Math.log2(length)) : 0
  return {
    top(index) {
      let pixels = index * estimate
      for (let i = index; i > 0; i -= i & -i) pixels += sums[i]
      return pixels
    },
    at(pixels) {
      let row = 0, correction = 0
      for (let bit = firstBit; bit; bit >>= 1) {
        const next = row + bit
        if (next <= length && next * estimate + correction + sums[next] <= pixels) {
          correction += sums[next]
          row = next
        }
      }
      return Math.min(row, Math.max(0, length - 1))
    },
    set(index, height) {
      if (index < 0 || index >= length || !Number.isFinite(height) || height <= 0) return false
      const delta = height - (measured[index] || estimate)
      if (!delta) return false
      measured[index] = height
      for (let i = index + 1; i <= length; i += i & -i) sums[i] += delta
      return true
    }
  }
}
