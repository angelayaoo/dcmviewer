import dicomParser from 'dicom-parser';

const TAG_NAMES = {
  x00020000: 'File Meta Information Group Length',
  x00020001: 'File Meta Information Version',
  x00020002: 'Media Storage SOP Class UID',
  x00020003: 'Media Storage SOP Instance UID',
  x00020010: 'Transfer Syntax UID',
  x00020012: 'Implementation Class UID',
  x00020013: 'Implementation Version Name',
  x00080005: 'Specific Character Set',
  x00080008: 'Image Type',
  x00080012: 'Instance Creation Date',
  x00080013: 'Instance Creation Time',
  x00080016: 'SOP Class UID',
  x00080018: 'SOP Instance UID',
  x00080020: 'Study Date',
  x00080021: 'Series Date',
  x00080022: 'Acquisition Date',
  x00080023: 'Content Date',
  x00080030: 'Study Time',
  x00080031: 'Series Time',
  x00080032: 'Acquisition Time',
  x00080033: 'Content Time',
  x00080050: 'Accession Number',
  x00080060: 'Modality',
  x00080064: 'Conversion Type',
  x00080070: 'Manufacturer',
  x00080080: 'Institution Name',
  x00080081: 'Institution Address',
  x00080090: 'Referring Physician Name',
  x00080100: 'Code Value',
  x00080102: 'Coding Scheme Designator',
  x00080104: 'Code Meaning',
  x00081010: 'Station Name',
  x00081030: 'Study Description',
  x0008103E: 'Series Description',
  x00081040: 'Institutional Department Name',
  x00081048: 'Physician(s) of Record',
  x00081050: 'Performing Physician Name',
  x00081090: 'Manufacturer Model Name',
  x00081110: 'Referenced Study Sequence',
  x00081120: 'Referenced Patient Sequence',
  x00100010: 'Patient Name',
  x00100020: 'Patient ID',
  x00100021: 'Issuer of Patient ID',
  x00100030: 'Patient Birth Date',
  x00100032: 'Patient Birth Time',
  x00100040: 'Patient Sex',
  x00100050: 'Patient Insurance Plan Code Sequence',
  x00100101: 'Patient Primary Language Code Sequence',
  x00100102: 'Patient Primary Language Modifier Code Sequence',
  x00101000: 'Other Patient IDs',
  x00101001: 'Other Patient Names',
  x00101002: 'Other Patient IDs Sequence',
  x00101010: 'Patient Age',
  x00101020: 'Patient Size',
  x00101021: 'Patient Size Code Sequence',
  x00101030: 'Patient Weight',
  x00101040: 'Patient Address',
  x00101060: 'Patient Mother Birth Name',
  x00101080: 'Military Rank',
  x00101081: 'Branch of Service',
  x00101090: 'Medical Record Locator',
  x00101100: 'Referenced Patient Photo Sequence',
  x00102000: 'Medical Alerts',
  x00102110: 'Allergies',
  x00102150: 'Country of Residence',
  x00102152: 'Region of Residence',
  x00102154: 'Patient Telephone Numbers',
  x00102160: 'Ethnic Group',
  x00102180: 'Occupation',
  x001021A0: 'Smoking Status',
  x001021B0: 'Additional Patient History',
  x001021C0: 'Pregnancy Status',
  x001021D0: 'Last Menstrual Date',
  x001021F0: 'Patient Religious Preference',
  x00102201: 'Patient Species Description',
  x00102202: 'Patient Species Code Sequence',
  x00102203: 'Patient Sex Neutered',
  x00102210: 'Anatomical Orientation Type',
  x00102292: 'Patient Breed Description',
  x00102293: 'Patient Breed Code Sequence',
  x00102294: 'Breed Registration Sequence',
  x00102295: 'Breed Registration Number',
  x00102296: 'Breed Registry Code Sequence',
  x00104000: 'Patient Comments',
  x00109431: 'Examined Body Thickness',
  x0020000D: 'Study Instance UID',
  x0020000E: 'Series Instance UID',
  x00200010: 'Study ID',
  x00200011: 'Series Number',
  x00200012: 'Acquisition Number',
  x00200013: 'Instance Number',
  x00200020: 'Patient Orientation',
  x00200032: 'Image Position (Patient)',
  x00200037: 'Image Orientation (Patient)',
  x00200052: 'Frame of Reference UID',
  x00201040: 'Position Reference Indicator',
  x00201041: 'Slice Location',
  x00280002: 'Samples per Pixel',
  x00280004: 'Photometric Interpretation',
  x00280006: 'Planar Configuration',
  x00280008: 'Number of Frames',
  x00280010: 'Rows',
  x00280011: 'Columns',
  x00280030: 'Pixel Spacing',
  x00280031: 'Zoom Factor',
  x00280032: 'Zoom Center',
  x00280034: 'Pixel Aspect Ratio',
  x00280051: 'Corrected Image',
  x00280100: 'Bits Allocated',
  x00280101: 'Bits Stored',
  x00280102: 'High Bit',
  x00280103: 'Pixel Representation',
  x00280106: 'Smallest Image Pixel Value',
  x00280107: 'Largest Image Pixel Value',
  x00280120: 'Pixel Padding Value',
  x00280121: 'Pixel Padding Range Limit',
  x00281050: 'Window Center',
  x00281051: 'Window Width',
  x00281052: 'Rescale Intercept',
  x00281053: 'Rescale Slope',
  x00281054: 'Rescale Type',
  x00281055: 'Window Center & Width Explanation',
  x00281056: 'VOI LUT Function',
  x00282110: 'Lossy Image Compression',
  x00282112: 'Lossy Image Compression Ratio',
  x00282114: 'Lossy Image Compression Method',
  x7FE00010: 'Pixel Data',
};

function getTagName(tag) {
  return TAG_NAMES[tag] || `Unknown (${tag})`;
}

function getTagIdentifier(group, element) {
  const g = group.substring(2);
  const e = element.substring(2);
  return `(${g},${e})`;
}

function formatValue(element, dataSet) {
  const tagStr = `x${element.tag.substring(1, 5)}${element.tag.substring(5, 9)}`;
  try {
    switch (element.vr) {
      case 'AE':
      case 'AS':
      case 'CS':
      case 'DA':
      case 'DS':
      case 'DT':
      case 'IS':
      case 'LO':
      case 'LT':
      case 'PN':
      case 'SH':
      case 'ST':
      case 'TM':
      case 'UC':
      case 'UI':
      case 'UR':
      case 'UT':
        return dataSet.string(tagStr) || '';
      case 'US':
        return String(dataSet.uint16(tagStr));
      case 'UL':
        return String(dataSet.uint32(tagStr));
      case 'SS':
        return String(dataSet.int16(tagStr));
      case 'SL':
        return String(dataSet.int32(tagStr));
      case 'FL':
        return String(dataSet.floatString(tagStr) || '');
      case 'FD':
        return String(dataSet.floatString(tagStr) || '');
      case 'OB':
      case 'OD':
      case 'OF':
      case 'OW':
      case 'UN':
        return `[Binary ${element.length} bytes]`;
      case 'SQ':
        return `[Sequence ${element.length} bytes]`;
      case 'AT':
        return `[Attribute Tag]`;
      default:
        return `[${element.length} bytes]`;
    }
  } catch {
    return `[${element.length} bytes]`;
  }
}

export function parseDicom(arrayBuffer) {
  const byteArray = new Uint8Array(arrayBuffer);
  const dataSet = dicomParser.parseDicom(byteArray);

  const rows = dataSet.uint16('x00280010') || 512;
  const columns = dataSet.uint16('x00280011') || 512;
  const bitsAllocated = dataSet.uint16('x00280100') || 16;
  const bitsStored = dataSet.uint16('x00280101') || 16;
  const highBit = dataSet.uint16('x00280102') || bitsStored - 1;
  const pixelRepresentation = dataSet.uint16('x00280103') || 0;
  const samplesPerPixel = dataSet.uint16('x00280002') || 1;
  const photometricInterpretation = dataSet.string('x00280004') || 'MONOCHROME2';
  const planarConfiguration = dataSet.uint16('x00280006') || 0;

  let windowCenter = parseFloat(dataSet.string('x00281050') || '');
  let windowWidth = parseFloat(dataSet.string('x00281051') || '');
  if (isNaN(windowCenter) || isNaN(windowWidth)) {
    windowCenter = (Math.pow(2, bitsStored) - 1) / 2;
    windowWidth = Math.pow(2, bitsStored);
  }
  if (windowWidth < 1) windowWidth = 1;

  const rescaleSlope = parseFloat(dataSet.string('x00281053') || '1');
  const rescaleIntercept = parseFloat(dataSet.string('x00281052') || '0');

  let pixelSpacingStr = dataSet.string('x00280030') || '';
  let pixelSpacing = null;
  if (pixelSpacingStr) {
    const parts = pixelSpacingStr.split('\\').map(parseFloat);
    if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      pixelSpacing = { row: parts[0], col: parts[1] };
    }
  }

  const sliceLocation = parseFloat(dataSet.string('x00201041') || 'NaN');
  const instanceNumber = dataSet.uint16('x00200013');

  const pixelDataElement = dataSet.elements.x7fe00010;
  if (!pixelDataElement) {
    return { error: 'No pixel data found in DICOM file' };
  }

  let pixelData;
  if (bitsAllocated === 8) {
    pixelData = new Uint8Array(
      dataSet.byteArray.buffer,
      dataSet.byteArray.byteOffset + pixelDataElement.dataOffset,
      rows * columns * samplesPerPixel
    );
  } else if (bitsAllocated === 16) {
    pixelData = new Uint16Array(
      dataSet.byteArray.buffer,
      dataSet.byteArray.byteOffset + pixelDataElement.dataOffset,
      rows * columns * samplesPerPixel
    );
  } else if (bitsAllocated === 32) {
    pixelData = new Float32Array(
      dataSet.byteArray.buffer,
      dataSet.byteArray.byteOffset + pixelDataElement.dataOffset,
      rows * columns * samplesPerPixel
    );
  } else {
    return { error: `Unsupported bits allocated: ${bitsAllocated}` };
  }

  pixelData = new Uint16Array(pixelData); // coerce to 16-bit for uniform rendering

  const dataMaxVal = (1 << bitsStored) - 1;
  let pMin = Infinity;
  let pMax = -Infinity;
  for (let i = 0; i < rows * columns; i++) {
    let val = pixelData[i];
    if (bitsStored < 16) val &= dataMaxVal;
    if (pixelRepresentation === 1 && bitsStored > 1) {
      const half = 1 << (bitsStored - 1);
      if (val >= half) val = val - (1 << bitsStored);
    }
    val = val * rescaleSlope + rescaleIntercept;
    if (val < pMin) pMin = val;
    if (val > pMax) pMax = val;
  }

  if (pMax <= pMin) { pMin = 0; pMax = dataMaxVal; }

  const fileHasWindow = !isNaN(windowCenter) && !isNaN(windowWidth) && windowWidth > 0;
  let useFileWindow = fileHasWindow;
  if (fileHasWindow) {
    const tagWlMin = windowCenter - windowWidth / 2;
    const tagWlMax = windowCenter + windowWidth / 2;
    if (tagWlMax < pMin || tagWlMin > pMax) {
      useFileWindow = false;
    }
  }
  if (!useFileWindow) {
    const range = pMax - pMin;
    windowCenter = (pMin + pMax) / 2;
    windowWidth = range > 0 ? range : dataMaxVal;
  }

  const tags = [];
  const elements = dataSet.elements;
  for (const key of Object.keys(elements)) {
    if (key === 'x7fe00010') continue;
    const el = elements[key];
    const group = el.tag.substring(1, 5);
    const elementNum = el.tag.substring(5, 9);
    tags.push({
      id: getTagIdentifier(group, elementNum),
      tag: el.tag,
      vr: el.vr,
      name: getTagName(el.tag),
      value: formatValue(el, dataSet),
      length: el.length,
    });
  }
  tags.sort((a, b) => a.id.localeCompare(b.id));

  const minRaw = bitsStored > 0 ? 0 : 0;
  const maxRaw = (1 << bitsStored) - 1;

  const meta = {
    rows,
    columns,
    bitsAllocated,
    bitsStored,
    highBit,
    pixelRepresentation,
    samplesPerPixel,
    photometricInterpretation,
    planarConfiguration,
    windowCenter,
    windowWidth,
    rescaleSlope,
    rescaleIntercept,
    pixelSpacing,
    sliceLocation,
    instanceNumber,
    minRaw,
    maxRaw,
  };

  return {
    dataSet,
    byteArray,
    tags,
    pixelData,
    meta,
  };
}
