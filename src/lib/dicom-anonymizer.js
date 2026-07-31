const PHI_GROUP_10_TAGS = [
  'x00100010',
  'x00100020',
  'x00100021',
  'x00100030',
  'x00100032',
  'x00100040',
  'x00100050',
  'x00100101',
  'x00100102',
  'x00101000',
  'x00101001',
  'x00101002',
  'x00101010',
  'x00101020',
  'x00101021',
  'x00101030',
  'x00101040',
  'x00101060',
  'x00101080',
  'x00101081',
  'x00101090',
  'x00101100',
  'x00102000',
  'x00102110',
  'x00102150',
  'x00102152',
  'x00102154',
  'x00102160',
  'x00102180',
  'x001021A0',
  'x001021B0',
  'x001021C0',
  'x001021D0',
  'x001021F0',
  'x00102201',
  'x00102202',
  'x00102203',
  'x00102210',
  'x00102292',
  'x00102293',
  'x00102294',
  'x00102295',
  'x00102296',
  'x00104000',
  'x00109431',
];

const PHI_GROUP_8_TAGS = [
  'x00080050',
  'x00080080',
  'x00080081',
  'x00080090',
  'x00080092',
  'x00080094',
  'x00080096',
  'x00080100',
  'x00080102',
  'x00080104',
  'x00081010',
  'x00081040',
  'x00081048',
  'x00081050',
  'x00081060',
  'x00081070',
  'x00081080',
];

function isPrivateTag(tag) {
  const group = parseInt(tag.substring(1, 5), 16);
  return (group & 1) !== 0;
}

function shouldAnonymize(tag) {
  const group = parseInt(tag.substring(1, 5), 16);
  if (group === 0x0010 && PHI_GROUP_10_TAGS.includes(tag)) return true;
  if (group === 0x0008 && PHI_GROUP_8_TAGS.includes(tag)) return true;
  if (isPrivateTag(tag)) return true;
  return false;
}

function anonymizeValue(buffer, offset, length) {
  const view = new Uint8Array(buffer, offset, length);
  for (let i = 0; i < length; i++) {
    view[i] = 0x20;
  }
}

export function anonymizeDicom(originalBuffer) {
  const byteArray = new Uint8Array(originalBuffer);
  const cloned = new Uint8Array(byteArray.length);
  cloned.set(byteArray);

  let offset = 0;

  const magic = String.fromCharCode(cloned[128], cloned[129], cloned[130], cloned[131]);
  if (magic !== 'DICM') {
    throw new Error('Not a valid DICOM file: missing DICM prefix');
  }

  const implicitVR = new Set([
    '1.2.840.10008.1.2',
    '1.2.840.10008.1.2.1',
    '1.2.840.10008.1.2.1.99',
    '1.2.840.10008.1.2.2',
  ]);

  offset = 132;
  let transferSyntax = '';
  let foundTransferSyntax = false;

  const view = new DataView(cloned.buffer);

  while (offset < cloned.length - 4) {
    const group = view.getUint16(offset, true);
    const element = view.getUint16(offset + 2, true);

    if (group === 0 && element === 0) break;

    const tag = `x${group.toString(16).padStart(4, '0')}${element.toString(16).padStart(4, '0')}`;

    if (tag === 'x00020010') {
      foundTransferSyntax = true;
      let vrOffset = offset + 4;
      let vr = String.fromCharCode(cloned[vrOffset], cloned[vrOffset + 1]);
      let vrRead = false;
      if (/^[A-Z]{2}$/.test(vr)) {
        vrRead = true;
      }

      let valueOffset;
      let valueLength;

      if (vrRead) {
        if (['OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UN', 'UR', 'UT'].includes(vr)) {
          offset += 8;
          valueLength = view.getUint32(offset + 4, true);
        } else {
          valueLength = view.getUint16(offset + 6, true);
        }
        valueOffset = offset + 8;
      } else {
        valueLength = view.getUint32(offset + 4, true);
        valueOffset = offset + 8;
      }

      const chars = [];
      for (let i = 0; i < valueLength; i++) {
        const c = cloned[valueOffset + i];
        if (c === 0) break;
        chars.push(String.fromCharCode(c));
      }
      transferSyntax = chars.join('');
    }

    if (shouldAnonymize(tag) && foundTransferSyntax) {
      const useImplicit = implicitVR.has(transferSyntax);

      let valueOffset;
      let valueLength;

      if (useImplicit) {
        valueLength = view.getUint32(offset + 4, true);
        valueOffset = offset + 8;
      } else {
        let vr = String.fromCharCode(cloned[offset + 4], cloned[offset + 5]);
        if (/^[A-Z]{2}$/.test(vr)) {
          if (['OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UN', 'UR', 'UT'].includes(vr)) {
            offset += 4;
            valueLength = view.getUint32(offset + 4, true);
          } else {
            valueLength = view.getUint16(offset + 6, true);
          }
          valueOffset = offset + 8;
        } else {
          valueLength = view.getUint32(offset + 4, true);
          valueOffset = offset + 8;
        }
      }

      if (valueOffset < cloned.length && valueLength > 0) {
        anonymizeValue(cloned.buffer, valueOffset, Math.min(valueLength, cloned.length - valueOffset));
      }
    }

    // Advance to next element (simplified: use same logic as above to compute skip)
    if (offset >= cloned.length - 4) break;

    const g2 = view.getUint16(offset, true);
    const e2 = view.getUint16(offset + 2, true);
    if (g2 === 0x0002) {
      // Meta info group — always explicit VR
      let vr2 = String.fromCharCode(cloned[offset + 4], cloned[offset + 5]);
      let len;
      if (/^[A-Z]{2}$/.test(vr2)) {
        if (['OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UN', 'UR', 'UT'].includes(vr2)) {
          offset += 4;
          len = view.getUint32(offset + 4, true);
        } else {
          len = view.getUint16(offset + 6, true);
        }
        offset += 8 + len;
      } else {
        len = view.getUint32(offset + 4, true);
        offset += 8 + len;
      }
    } else {
      const useImplicit = implicitVR.has(transferSyntax);
      if (useImplicit) {
        const len = view.getUint32(offset + 4, true);
        if (len === 0xffffffff) break;
        offset += 8 + len;
      } else {
        let vr2 = String.fromCharCode(cloned[offset + 4], cloned[offset + 5]);
        let len;
        if (/^[A-Z]{2}$/.test(vr2)) {
          if (['OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UN', 'UR', 'UT'].includes(vr2)) {
            offset += 4;
            len = view.getUint32(offset + 4, true);
          } else {
            len = view.getUint16(offset + 6, true);
          }
          offset += 8 + len;
        } else {
          len = view.getUint32(offset + 4, true);
          if (len === 0xffffffff) break;
          offset += 8 + len;
        }
      }
    }
  }

  return cloned.buffer;
}

export function anonymizeUsingDataSet(dataSet, originalBuffer, byteArray) {
  return anonymizeDicom(originalBuffer);
}
