(function(){
  var form = document.getElementById('f4e-form');
  var msg = document.getElementById('f4e-msg');

  /* --- Individual / company --- */
  var typPerson = document.getElementById('typ-person');
  var typFirma = document.getElementById('typ-firma');
  var blockPerson = document.getElementById('block-person');
  var blockFirma = document.getElementById('block-firma');
  var vorname = document.getElementById('f-vorname');
  var nachname = document.getElementById('f-nachname');
  var firma = document.getElementById('f-firma');

  function applyTyp(){
    var isFirma = typFirma.checked;
    blockPerson.hidden = isFirma;
    blockFirma.hidden = !isFirma;
    vorname.required = !isFirma;
    nachname.required = !isFirma;
    firma.required = isFirma;
  }
  typPerson.addEventListener('change', applyTyp);
  typFirma.addEventListener('change', applyTyp);

  /* --- Zählpunkt validation --- */
  // The PDF template prints this prefix next to the field, so only the last 20 digits are written into it.
  var ZP_PREFIX = 'AT00310000000';
  var zpBezieher = document.getElementById('f-zaehlpunkt-bezieher');
  var zpEinspeiser = document.getElementById('f-zaehlpunkt-einspeiser');

  function zpStrip(raw){ return raw.replace(/[\s.\-]/g, '').toUpperCase(); }

  function zpRest(raw){
    var v = zpStrip(raw);
    if (v.length === 33 && v.indexOf(ZP_PREFIX) === 0) v = v.slice(13);
    return /^\d{20}$/.test(v) ? v : null;
  }

  function zpMessage(input){
    var v = zpStrip(input.value);
    if (!v) return '';
    if (v.indexOf('AT') === 0 && v.indexOf(ZP_PREFIX) !== 0 && ZP_PREFIX.indexOf(v) !== 0){
      return 'Diese Zählpunktnummer gehört nicht zum Netz der Linz Netz GmbH (sie muss mit AT 003100 00000 beginnen). Eine Teilnahme ist nur im Netz der Linz Netz GmbH möglich.';
    }
    var rest = zpRest(input.value);
    if (rest === null){
      return 'Bitte geben Sie die Zählpunktnummer vollständig ein: alle 33 Zeichen (beginnt mit AT 003100 00000) oder nur die letzten 20 Ziffern.';
    }
    if (input === zpEinspeiser && rest.slice(0, 2) !== '99'){
      return 'Die Zählpunktnummer für die Einspeisung beginnt nach AT 003100 00000 mit 99. Bitte prüfen Sie Ihre Angabe.';
    }
    return '';
  }

  function updateZaehlpunktValidity(){
    var einspeiserVisible = !document.getElementById('block-zaehlpunkt-einspeiser').hidden;
    var msgEinspeiser = einspeiserVisible ? zpMessage(zpEinspeiser) : '';
    if (einspeiserVisible && !msgEinspeiser){
      var a = zpRest(zpBezieher.value), b = zpRest(zpEinspeiser.value);
      if (a !== null && a === b){
        msgEinspeiser = 'Strombezug und Einspeisung haben zwei verschiedene Zählpunktnummern. Bitte prüfen Sie Ihre Angaben.';
      }
    }
    zpBezieher.setCustomValidity(zpMessage(zpBezieher));
    zpEinspeiser.setCustomValidity(msgEinspeiser);
  }
  zpBezieher.addEventListener('input', updateZaehlpunktValidity);
  zpEinspeiser.addEventListener('input', updateZaehlpunktValidity);

  /* --- IBAN validation (ISO 13616 mod-97 checksum) --- */
  var ibanInput = document.getElementById('f-iban');

  function compactUpper(raw){ return raw.replace(/[\s\-]/g, '').toUpperCase(); }

  function isValidIban(raw){
    var v = compactUpper(raw);
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v)) return false;
    if (v.slice(0, 2) === 'AT' && v.length !== 20) return false;
    var r = v.slice(4) + v.slice(0, 4), rem = 0;
    for (var i = 0; i < r.length; i++){
      var d = String(parseInt(r[i], 36));               // A=10 … Z=35, digits unchanged
      for (var j = 0; j < d.length; j++) rem = (rem * 10 + Number(d[j])) % 97;
    }
    return rem === 1;
  }

  function formatIban(raw){ return compactUpper(raw).replace(/(.{4})/g, '$1 ').trim(); }

  function updateIbanValidity(){
    var empty = compactUpper(ibanInput.value) === '';
    ibanInput.setCustomValidity(empty || isValidIban(ibanInput.value) ? '' :
      'Diese IBAN ist ungültig. Bitte prüfen Sie jede Stelle. Eine österreichische IBAN hat 20 Zeichen und beginnt mit AT.');
  }
  ibanInput.addEventListener('input', updateIbanValidity);

  /* --- Membership type --- */
  var rolleRadios = form.querySelectorAll('input[name="Rolle"]');
  var blockStrombedarf = document.getElementById('block-strombedarf');
  var blockAnlagengroesse = document.getElementById('block-anlagengroesse');
  var blockUst = document.getElementById('block-ust');
  var speicherRadios = form.querySelectorAll('input[name="Speicher"]');
  var speicherKapazitaet = document.getElementById('f-speicher-kapazitaet');

  function isBeide(){
    return form.querySelector('input[name="Rolle"]:checked').value === 'Bezieher und Einspeiser';
  }

  // Storage capacity is only asked for (and required) when a storage exists.
  function applySpeicher(){
    var ja = document.getElementById('speicher-ja').checked;
    document.getElementById('block-speicher-kapazitaet').hidden = !ja;
    speicherKapazitaet.required = isBeide() && ja;
  }
  speicherRadios.forEach(function(r){ r.addEventListener('change', applySpeicher); });

  function applyRolle(){
    var isBeidemitglied = isBeide();
    blockStrombedarf.hidden = false;
    blockAnlagengroesse.hidden = !isBeidemitglied;
    document.getElementById('f-anlagengroesse').required = isBeidemitglied;
    speicherRadios[0].required = isBeidemitglied;
    blockUst.hidden = !isBeidemitglied;
    form.querySelectorAll('input[name="USt_Behandlung"]')[0].required = isBeidemitglied;
    document.getElementById('block-zaehlpunkt-einspeiser').hidden = !isBeidemitglied;
    document.getElementById('f-zaehlpunkt-einspeiser').required = isBeidemitglied;
    document.getElementById('block-teilnahmefaktor-einspeiser').hidden = !isBeidemitglied;
    document.getElementById('f-teilnahmefaktor-einspeiser').required = isBeidemitglied;
    applySpeicher();
    updateZaehlpunktValidity();
  }
  rolleRadios.forEach(function(r){ r.addEventListener('change', applyRolle); });

  /* --- VAT status and storage: visual highlight --- */
  var ustRadios = form.querySelectorAll('input[name="USt_Behandlung"], input[name="Speicher"]');

  function applyUst(){
    ustRadios.forEach(function(r){
      r.closest('.f4e-radio-item').classList.toggle('checked', r.checked);
    });
  }
  ustRadios.forEach(function(r){ r.addEventListener('change', applyUst); });
  applyUst();

  /* --- Copy account holder name from personal details --- */
  document.getElementById('btn-uebernehmen').addEventListener('click', function(){
    var name = typFirma.checked ? firma.value : (vorname.value + ' ' + nachname.value).trim();
    var holder = document.getElementById('f-kontoinhaber');
    holder.value = name;
    holder.dispatchEvent(new Event('input', { bubbles: true }));
  });

  applyTyp();
  applyRolle();

  /* ============================================================ */
  /* PDF generation (pdf-lib) — fills the form template locally   */
  /* in the browser; no server involved.                          */
  /* ============================================================ */

  // PDF template: pages 0-1 = Bezieher, pages 2-3 = Einspeiser, all with AcroForm fields.
  // The SEPA direct debit mandate is part of page 2 of each application.
  var PDF_TEMPLATE = '/assets/docs/Aufnahmeantrag-template.pdf';

  // Austrian notation for decimals in the PDF (9.5 -> 9,5).
  function decimalDe(value){ return value == null || value === '' ? '' : String(value).replace('.', ','); }

  async function generatePdf(){
    var data = Object.fromEntries(new FormData(form));
    var isBeidemitglied = data.Rolle === 'Bezieher und Einspeiser';
    var isFirma = data.Antragstellertyp === 'Firma';

    var bytes = await fetch(PDF_TEMPLATE).then(function(r){
      if (!r.ok) throw new Error('Vorlage nicht erreichbar: ' + PDF_TEMPLATE);
      return r.arrayBuffer();
    });

    var pdfDoc = await PDFLib.PDFDocument.load(bytes);
    var pdfForm = pdfDoc.getForm();

    var vorname = isFirma ? '' : (data.Vorname || '');
    var nachname = isFirma ? '' : (data.Nachname || '');
    var organisation = isFirma ? (data.Firmenname || '') : '';
    var fullAddress = (data.Strasse_Hausnummer || '') + ', ' + (data.PLZ || '') + ' ' + (data.Ort || '');

    function setText(name, value){
      if (value == null || value === '') return;
      try { pdfForm.getTextField(name).setText(String(value)); } catch(e){}
    }
    function checkField(name){
      try { pdfForm.getCheckBox(name).check(); } catch(e){}
    }
    function hasField(name){
      try { pdfForm.getField(name); return true; } catch(e){ return false; }
    }

    // Zählpunkt: the template has either one field (...Zaehlpunktnummer) or 20 single-digit boxes (...Zaehlpunkt01-20).
    function setZaehlpunkt(role, rest){
      if (!rest) return;
      var base = 'txt' + role + 'Zaehlpunkt';
      if (!hasField(base + '01')){ setText(base + 'nummer', rest); return; }
      for (var i = 0; i < 20; i++) setText(base + String(i + 1).padStart(2, '0'), rest.charAt(i));
    }

    // Fields that appear in the same form on both applications
    function fillCommon(role){
      setText('txt' + role + 'Vorname',             vorname);
      setText('txt' + role + 'Nachname',            nachname);
      setText('txt' + role + 'Organisation',        organisation);
      setText('txt' + role + 'Adresse',             fullAddress);
      setText('txt' + role + 'Email',               data.email);
      setText('txt' + role + 'Telefon',             data.Telefon);
      setText('txt' + role + 'UidNummer',           data.UID_Nummer);
      setText('txt' + role + 'Kontoinhaber',        data.Kontoinhaber);
      setText('txt' + role + 'KontoinhaberAdresse', data.Kontoinhaber_Adresse);
      setText('txt' + role + 'Iban',                formatIban(data.IBAN));
      if (data.Unterlagen_Akzeptiert) checkField('chk' + role + 'UnterlagenAkzeptiert');
    }

    // Bezieher application (pages 0-1) - always filled
    fillCommon('Bezieher');
    setZaehlpunkt('Bezieher', zpRest(data.Zaehlpunkt_Bezieher_Rest));
    setText('nbrBezieherTeilnahmefaktor', data.Teilnahmefaktor_Bezieher);
    setText('nbrBezieherStrombedarf',     data.Strombedarf_kWh);

    // Einspeiser application (pages 2-3) - only for combined membership
    if (isBeidemitglied){
      fillCommon('Einspeiser');
      setZaehlpunkt('Einspeiser', zpRest(data.Zaehlpunkt_Einspeiser_Rest));
      setText('nbrEinspeiserTeilnahmefaktor', data.Teilnahmefaktor_Einspeiser);
      setText('nbrEinspeiserAnlagengroesse',  decimalDe(data.Anlagengroesse_kWp));
      if (data.Speicher === 'ja'){
        checkField('chkEinspeiserSpeicherJa');
        setText('nbrEinspeiserSpeicherKapazitaet', decimalDe(data.Speicher_Kapazitaet_kWh));
      } else if (data.Speicher === 'nein'){
        checkField('chkEinspeiserSpeicherNein');
      }
      // VAT status only matters for the feed-in credit note; consumption always carries statutory VAT.
      if (data.USt_Behandlung) checkField('chkEinspeiserUst' + data.USt_Behandlung);
    }

    // Flatten fields; remove the Einspeiser application for Bezieher-only membership
    pdfForm.flatten();
    if (!isBeidemitglied){
      pdfDoc.removePage(3);
      pdfDoc.removePage(2);
    }

    return pdfDoc.save();
  }

  /* --- Result: download links, share button, next steps --- */
  var btnPdf = document.getElementById('btn-pdf');
  var nextBox = document.getElementById('f4e-next');
  var dlAntrag = document.getElementById('dl-antrag');
  var btnShare = document.getElementById('btn-share');
  var shareHint = document.getElementById('share-hint');
  var objectUrls = [];
  var shareFiles = [];

  function showError(text){
    msg.textContent = 'Das PDF konnte nicht erstellt werden. Bitte versuchen Sie es noch einmal oder verwenden Sie das Papierformular. (Technische Details: ' + text + ')';
    msg.className = 'f4e-msg show err';
  }

  function showResult(antragBytes){
    // Old URLs are only revoked when a new PDF replaces them; revoking right after a click breaks downloads in Safari/Firefox.
    objectUrls.forEach(function(u){ URL.revokeObjectURL(u); });
    var antrag = new File([antragBytes], '4e-Aufnahmeantrag.pdf', { type: 'application/pdf' });
    shareFiles = [antrag];
    dlAntrag.href = URL.createObjectURL(antrag);
    objectUrls = [dlAntrag.href];
    btnShare.hidden = !(navigator.canShare && navigator.canShare({ files: shareFiles }));
    shareHint.hidden = btnShare.hidden;
    nextBox.hidden = false;
    nextBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    nextBox.focus({ preventScroll: true });
  }

  btnShare.addEventListener('click', function(){
    navigator.share({ files: shareFiles, title: 'Aufnahmeantrag 4E Schwertberg' }).catch(function(e){
      if (e && e.name === 'AbortError') return;
      msg.textContent = 'Das Teilen hat nicht funktioniert. Bitte speichern Sie das PDF über die Schaltfläche oben und hängen Sie es selbst an Ihre E-Mail an. (Technische Details: ' + (e && e.message ? e.message : String(e)) + ')';
      msg.className = 'f4e-msg show err';
    });
  });

  // Edited answers would leave the PDF shown here out of date.
  function hideResult(){ nextBox.hidden = true; }
  form.addEventListener('input', hideResult);
  form.addEventListener('change', hideResult);

  btnPdf.addEventListener('click', function(){
    updateZaehlpunktValidity();
    updateIbanValidity();
    if (!form.reportValidity()) return;
    btnPdf.disabled = true;
    btnPdf.textContent = 'PDF wird erstellt ...';
    msg.className = 'f4e-msg';
    generatePdf()
      .then(showResult)
      .catch(function(e){
        console.error(e);
        showError(e && e.message ? e.message : String(e));
      })
      .finally(function(){
        btnPdf.disabled = false;
        btnPdf.textContent = 'Antrag erstellen (PDF)';
      });
  });
})();
