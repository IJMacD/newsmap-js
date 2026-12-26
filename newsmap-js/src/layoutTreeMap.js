/**
 *
 * @param {number[]} values
 * @param {{ width: number, height: number }} dimensions
 */
export function layoutTreeMap(values, { width, height }) {
  const dimensions = [];

  if (!values.length) {
    return dimensions;
  }

  const totalValue = values.reduce(sum, 0);
  if (!(totalValue > 0) || !(width > 0) || !(height > 0)) {
    return values.map(() => ({ top: 0, left: 0, width: 0, height: 0 }));
  }

  const ratio = height / width;

  let valueWidth = Math.sqrt(totalValue / ratio);
  let valueHeight = valueWidth * ratio;

  const scale = width / valueWidth;

  // Lay each row along the shorter side of the remaining rectangle.
  let horizontal = valueWidth < valueHeight;
  /** @type {number[]} */
  const row = [];

  let currentX = 0;
  let currentY = 0;

  values.forEach((value) => {
    const rowFixedDimension = horizontal ? valueWidth : valueHeight;
    const worst_currentValues = worstAspectRatio(row, rowFixedDimension);
    const worst_withAddition = worstAspectRatio([...row, value], rowFixedDimension);

    if (worst_withAddition > worst_currentValues) {
      finalizeRow(row);
    }

    row.push(value);
  });

  if (row.length) {
    finalizeRow(row);
  }

  return dimensions;

  /**
   * @param {number[]} row
   */
  function finalizeRow(row) {
    let rowValue = row.reduce(sum, 0);
    let rowWidth;
    let rowHeight;
    let x = currentX;
    let y = currentY;

    if (!horizontal) {
      rowWidth = rowValue / valueHeight;
      rowHeight = valueHeight;
      valueWidth -= rowWidth;
      currentX += rowWidth;
    }
    else {
      rowWidth = valueWidth;
      rowHeight = rowValue / valueWidth;
      valueHeight -= rowHeight;
      currentY += rowHeight;
    }

    for (const value of row) {
      let cellWidth;
      let cellHeight;

      if (!horizontal) {
        cellWidth = rowWidth;
        cellHeight = value / rowWidth;
      }
      else {
        cellWidth = value / rowHeight;
        cellHeight = rowHeight;
      }

      dimensions.push({
        top: y * scale,
        left: x * scale,
        width: cellWidth * scale,
        height: cellHeight * scale,
      });

      if (!horizontal) {
        y += cellHeight;
      }
      else {
        x += cellWidth;
      }
    }

    horizontal = valueWidth < valueHeight;

    row.length = 0;
  }
}

/**
 * Returns the worst (most-extreme) aspect ratio found in this row
 * @param {number[]} R
 * @param {number} w
 */
function worstAspectRatio(/* row */ R, /* width */ w) {
  if (!R.length)
    return Infinity;

  var w_2 = w * w;
  var s = R.reduce(sum, 0);
  var s_2 = s * s;
  var r_max = Math.max(...R);
  var r_min = Math.min(...R);

  return Math.max(w_2 * r_min / s_2, s_2 / (w_2 * r_max));
}

/**
 * @param {number} a
 * @param {number} b
 */
function sum(a, b) {
  return a + b;
}
