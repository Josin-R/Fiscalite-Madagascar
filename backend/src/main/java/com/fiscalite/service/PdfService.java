package com.fiscalite.service;

import com.fiscalite.entity.Paiement;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

@Service
public class PdfService {

    @Value("${app.upload.dir}")
    private String uploadDir;

    // ── Palette officielle ───────────────────────────────────────
    private static final BaseColor VERT_FONCE     = new BaseColor(10, 74, 47);
    private static final BaseColor VERT_MID       = new BaseColor(13, 107, 67);
    private static final BaseColor VERT_CLAIR     = new BaseColor(220, 252, 231);
    private static final BaseColor VERT_PALE      = new BaseColor(240, 247, 242);
    private static final BaseColor OR             = new BaseColor(212, 168, 71);
    private static final BaseColor ROUGE_TAMPON   = new BaseColor(160, 30, 30);
    private static final BaseColor GRIS_TEXTE     = new BaseColor(61, 107, 82);
    private static final BaseColor GRIS_MUTED     = new BaseColor(122, 170, 140);
    private static final BaseColor GRIS_BORDURE   = new BaseColor(209, 232, 218);
    private static final BaseColor NOIR_TITRE     = new BaseColor(10, 46, 26);

    // ── Polices ──────────────────────────────────────────────────
    private static final Font F_TITRE_MALGACHE =
            new Font(Font.FontFamily.HELVETICA, 16, Font.BOLD, VERT_FONCE);
    private static final Font F_TITRE_FR =
            new Font(Font.FontFamily.HELVETICA, 10, Font.ITALIC, GRIS_TEXTE);
    private static final Font F_ANNEE =
            new Font(Font.FontFamily.HELVETICA, 36, Font.BOLD, VERT_MID);
    private static final Font F_SECTION_HEADER =
            new Font(Font.FontFamily.HELVETICA, 8, Font.BOLD, BaseColor.WHITE);
    private static final Font F_LABEL =
            new Font(Font.FontFamily.HELVETICA, 7, Font.ITALIC, GRIS_MUTED);
    private static final Font F_LABEL_MG =
            new Font(Font.FontFamily.HELVETICA, 7, Font.BOLD, GRIS_TEXTE);
    private static final Font F_VALEUR =
            new Font(Font.FontFamily.HELVETICA, 10, Font.BOLD, NOIR_TITRE);
    private static final Font F_VALEUR_MONTANT =
            new Font(Font.FontFamily.HELVETICA, 14, Font.BOLD, VERT_FONCE);
    private static final Font F_SMALL =
            new Font(Font.FontFamily.HELVETICA, 7, Font.NORMAL, GRIS_MUTED);
    private static final Font F_TAMPON =
            new Font(Font.FontFamily.HELVETICA, 7, Font.BOLD, ROUGE_TAMPON);
    private static final Font F_REPOBLIKA =
            new Font(Font.FontFamily.HELVETICA, 7, Font.BOLD, VERT_FONCE);
    private static final Font F_DEVIZE =
            new Font(Font.FontFamily.HELVETICA, 6, Font.ITALIC, GRIS_TEXTE);
    private static final Font F_SIGNATURE_LABEL =
            new Font(Font.FontFamily.HELVETICA, 7, Font.BOLD, VERT_MID);
    private static final Font F_SIGNATURE_HINT =
            new Font(Font.FontFamily.HELVETICA, 7, Font.ITALIC, new BaseColor(180, 200, 188));
    private static final Font F_NIF_LABEL =
            new Font(Font.FontFamily.HELVETICA, 7, Font.BOLD, VERT_FONCE);

    public byte[] genererRecuPaiement(Paiement paiement) throws Exception {

        // Paysage A4 — comme la vraie carte fiscale
        Document doc = new Document(PageSize.A4.rotate(), 28, 28, 28, 28);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = PdfWriter.getInstance(doc, baos);
        doc.open();

        PdfContentByte cb = writer.getDirectContent();
        float W = doc.getPageSize().getWidth();
        float H = doc.getPageSize().getHeight();
        float mL = 28f, mR = 28f, mT = 28f;

        // ══ BANDE VERTE SUPÉRIEURE (épaisse) ══════════════════════
        cb.setColorFill(VERT_FONCE);
        cb.rectangle(mL, H - mT - 6, W - mL - mR, 6);
        cb.fill();

        // ══ BANDE OR FINE sous la bande verte ══════════════════════
        cb.setColorFill(OR);
        cb.rectangle(mL, H - mT - 9, W - mL - mR, 2);
        cb.fill();

        // ══ EN-TÊTE ══════════════════════════════════════════════
        PdfPTable entete = new PdfPTable(new float[]{18f, 46f, 18f, 18f});
        entete.setWidthPercentage(100);
        entete.setSpacingBefore(14);

        // Col 1 — République Malagasy
        PdfPCell cRepoblika = noBorder();
        cRepoblika.addElement(p("REPOBLIKAN'I MADAGASIKARA", F_REPOBLIKA));
        cRepoblika.addElement(p("Fitiavana · Tanindrazana · Fandrosoana", F_DEVIZE));
        entete.addCell(cRepoblika);

        // Col 2 — Titre principal
        PdfPCell cTitre = noBorder();
        cTitre.setHorizontalAlignment(Element.ALIGN_CENTER);
        Paragraph pTitre = new Paragraph();
        pTitre.setAlignment(Element.ALIGN_CENTER);
        pTitre.add(new Chunk("KARATRY NY MPANDOA HETRA\n", F_TITRE_MALGACHE));
        pTitre.add(new Chunk("Carte fiscale — Reçu officiel de paiement de patente", F_TITRE_FR));
        cTitre.addElement(pTitre);
        entete.addCell(cTitre);

        // Col 3 — Zone QR / Hologramme simulée
        PdfPCell cQr = new PdfPCell();
        cQr.setBorderColor(GRIS_BORDURE);
        cQr.setBorderWidth(1f);
        cQr.setFixedHeight(52);
        cQr.setHorizontalAlignment(Element.ALIGN_CENTER);
        cQr.setVerticalAlignment(Element.ALIGN_MIDDLE);
        Paragraph pQrHint = new Paragraph("[ QR ]\n" + paiement.getCommerce().getId().toString().substring(0,8).toUpperCase(), F_SMALL);
        pQrHint.setAlignment(Element.ALIGN_CENTER);
        cQr.addElement(pQrHint);
        entete.addCell(cQr);

        // Col 4 — Année
        PdfPCell cAnnee = noBorder();
        cAnnee.setHorizontalAlignment(Element.ALIGN_RIGHT);
        cAnnee.addElement(p(String.valueOf(paiement.getAnnee()), F_ANNEE));
        entete.addCell(cAnnee);

        doc.add(entete);

        // ── Séparateur vert + or ──────────────────────────────────
        addHRule(cb, mL, H, mT, W, mR, 75);

        doc.add(Chunk.NEWLINE);

        // ══ BLOC NIF + DATES + MONTANT ════════════════════════════
        PdfPTable blocTop = new PdfPTable(new float[]{50f, 50f});
        blocTop.setWidthPercentage(100);
        blocTop.setSpacingBefore(2);

        // Gauche — identification fiscale
        PdfPCell bLeft = new PdfPCell();
        bLeft.setBackgroundColor(VERT_PALE);
        bLeft.setBorderColor(GRIS_BORDURE);
        bLeft.setPadding(10);

        bLeft.addElement(labelValeur(
                "LAHARAM-PAMANTARANA ARA-KETRA :",
                "Numéro d'Identification Fiscale",
                paiement.getCommerce().getId().toString().substring(0, 16).toUpperCase()
        ));
        bLeft.addElement(spacer());
        bLeft.addElement(labelValeur(
                "FE-POTOANA FARANY AHARETAN'NY KARATRA :",
                "Date limite de validité de la carte",
                paiement.getDatePaiement().plusYears(1).format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))
        ));
        bLeft.addElement(spacer());
        bLeft.addElement(labelValeur(
                "SAMPANDRAHARAHAN'NY HETRA :",
                "Unité Opérationnelle",
                "CENTRE FISCAL " + paiement.getCommerce().getProvince().getNom().toUpperCase()
        ));
        bLeft.addElement(spacer());
        bLeft.addElement(labelValeur(
                "LAHARANA NY RESIPY :",
                "Numéro du reçu",
                paiement.getNumeroRecu()
        ));
        blocTop.addCell(bLeft);

        // Droite — montant (mise en valeur)
        PdfPCell bRight = new PdfPCell();
        bRight.setBackgroundColor(VERT_CLAIR);
        bRight.setBorderColor(VERT_MID);
        bRight.setBorderWidth(1.5f);
        bRight.setPadding(10);
        bRight.setHorizontalAlignment(Element.ALIGN_CENTER);

        Paragraph pMontantLabel = new Paragraph("VOLA NALOA  ·  Montant payé", F_LABEL);
        pMontantLabel.setAlignment(Element.ALIGN_CENTER);
        bRight.addElement(pMontantLabel);

        Paragraph pMontant = new Paragraph(
                String.format("%,.0f Ar", paiement.getMontant().doubleValue()), F_VALEUR_MONTANT
        );
        pMontant.setAlignment(Element.ALIGN_CENTER);
        bRight.addElement(pMontant);

        bRight.addElement(spacer());
        bRight.addElement(labelValeurCenter(
                "TAONA  ·  Année fiscale",
                String.valueOf(paiement.getAnnee())
        ));
        bRight.addElement(spacer());
        bRight.addElement(labelValeurCenter(
                "DATY FANDOAVANA  ·  Date de paiement",
                paiement.getDatePaiement().format(DateTimeFormatter.ofPattern("dd/MM/yyyy  HH:mm"))
        ));
        bRight.addElement(spacer());
        bRight.addElement(labelValeurCenter(
                "NANDRAY  ·  Enregistré par",
                paiement.getEnregistrePar().getNom() + " " + paiement.getEnregistrePar().getPrenom()
        ));
        blocTop.addCell(bRight);

        doc.add(blocTop);

        // ══ BLOC ÉTABLISSEMENT ═════════════════════════════════════
        PdfPTable blocEtab = new PdfPTable(new float[]{35f, 32f, 33f});
        blocEtab.setWidthPercentage(100);
        blocEtab.setSpacingBefore(0);

        // Header
        PdfPCell hEtab = new PdfPCell();
        hEtab.setColspan(3);
        hEtab.setBackgroundColor(VERT_FONCE);
        hEtab.setPadding(6);
        hEtab.setHorizontalAlignment(Element.ALIGN_CENTER);
        hEtab.setBorder(Rectangle.NO_BORDER);
        Paragraph pHEtab = new Paragraph("INFORMATIONS SUR L'ÉTABLISSEMENT COMMERCIAL", F_SECTION_HEADER);
        pHEtab.setAlignment(Element.ALIGN_CENTER);
        hEtab.addElement(pHEtab);
        blocEtab.addCell(hEtab);

        // Col 1 — Propriétaire
        PdfPCell c1 = cellPadded(10);
        c1.addElement(labelValeur(
                "Anarana sy fanampiny / Anaran'ny orinasa :",
                "Prénoms et nom / Raison Sociale",
                paiement.getCommerce().getProprietaire().getNomComplet()
        ));
        c1.addElement(spacer());
        c1.addElement(labelValeur(
                "Laharan'ny karapanondrom-pirenena :",
                "Numéro CIN",
                paiement.getCommerce().getProprietaire().getNumeroCin()
        ));
        c1.addElement(spacer());
        c1.addElement(labelValeur(
                "Asa atao / Activité(s) :",
                "",
                paiement.getCommerce().getTypeActivite()
        ));
        blocEtab.addCell(c1);

        // Col 2 — Commerce
        PdfPCell c2 = cellPadded(10);
        c2.setBackgroundColor(VERT_PALE);
        c2.addElement(labelValeur(
                "Anarana ara-barotra :",
                "Nom commercial",
                paiement.getCommerce().getNomCommerce()
        ));
        c2.addElement(spacer());
        c2.addElement(labelValeur(
                "Adiresy / Foibe :",
                "Adresse / Siège",
                paiement.getCommerce().getAdresse() != null
                        ? paiement.getCommerce().getAdresse() : "—"
        ));
        c2.addElement(spacer());
        c2.addElement(labelValeur(
                "Faritany / Province :",
                "",
                paiement.getCommerce().getProvince().getNom()
        ));
        blocEtab.addCell(c2);

        // Col 3 — SIGNATURE PROPRIÉTAIRE
        PdfPCell c3 = cellPadded(10);
        c3.setBackgroundColor(new BaseColor(255, 255, 245));

        Paragraph pSigTitle = new Paragraph();
        pSigTitle.add(new Chunk("Sonia ny mpandoa / ", F_LABEL));
        pSigTitle.add(new Chunk("Signature du contribuable", F_SIGNATURE_LABEL));
        c3.addElement(pSigTitle);

        // Zone de signature propriétaire
        PdfPTable zoneSig = new PdfPTable(1);
        zoneSig.setWidthPercentage(100);
        zoneSig.setSpacingBefore(4);
        PdfPCell zSig = new PdfPCell();
        zSig.setFixedHeight(58);
        zSig.setBorderColor(GRIS_BORDURE);
        zSig.setBorderWidth(1.5f);
        zSig.setBackgroundColor(BaseColor.WHITE);
        Paragraph pHintSig = new Paragraph("(Signature du propriétaire)", F_SIGNATURE_HINT);
        pHintSig.setAlignment(Element.ALIGN_CENTER);
        zSig.addElement(pHintSig);
        zoneSig.addCell(zSig);
        c3.addElement(zoneSig);

        Paragraph pDateSig = new Paragraph("Date : ___/___/______", F_SMALL);
        pDateSig.setSpacingBefore(4);
        c3.addElement(pDateSig);

        blocEtab.addCell(c3);
        doc.add(blocEtab);

        // ══ PIED DE PAGE ═══════════════════════════════════════════
        PdfPTable footer = new PdfPTable(new float[]{42f, 28f, 30f});
        footer.setWidthPercentage(100);
        footer.setSpacingBefore(0);

        // Mention légale
        PdfPCell fLegal = cellPadded(7);
        fLegal.setBorderWidthTop(2f);
        fLegal.setBorderColorTop(VERT_FONCE);
        fLegal.setBorderWidthBottom(0); fLegal.setBorderWidthLeft(0); fLegal.setBorderWidthRight(0);
        fLegal.addElement(p(
                "Ce document est un reçu officiel émis par l'Administration Fiscale de Madagascar.\n" +
                        "Tout faux ou usage de faux est passible de poursuites judiciaires conformément à la loi.",
                F_SMALL
        ));
        footer.addCell(fLegal);

        // TAMPON OFFICIEL
        PdfPCell fTampon = cellPadded(7);
        fTampon.setBorderWidthTop(2f);
        fTampon.setBorderColorTop(VERT_FONCE);
        fTampon.setBorderWidthBottom(0); fTampon.setBorderWidthLeft(0); fTampon.setBorderWidthRight(0);
        fTampon.setHorizontalAlignment(Element.ALIGN_CENTER);

        Paragraph pTamponSig = new Paragraph(
                "Sonia sy fitomboky ny lehiben'ny sampandraharaha\nSignature et cachet du chef de l'unité",
                F_LABEL
        );
        pTamponSig.setAlignment(Element.ALIGN_CENTER);
        fTampon.addElement(pTamponSig);

        // Cercle tampon dessiné directement
        PdfPTable tblTampon = new PdfPTable(1);
        tblTampon.setWidthPercentage(85);
        tblTampon.setSpacingBefore(4);
        PdfPCell cTampon = new PdfPCell();
        cTampon.setFixedHeight(38);
        cTampon.setBorderColor(ROUGE_TAMPON);
        cTampon.setBorderWidth(1.5f);
        cTampon.setBackgroundColor(new BaseColor(255, 248, 248));
        Paragraph pTamponTxt = new Paragraph(
                "DIRECTION GÉNÉRALE DES IMPÔTS\nRÉPUBLIQUE DE MADAGASCAR",
                F_TAMPON
        );
        pTamponTxt.setAlignment(Element.ALIGN_CENTER);
        cTampon.addElement(pTamponTxt);
        tblTampon.addCell(cTampon);
        fTampon.addElement(tblTampon);
        footer.addCell(fTampon);

        // Numéro reçu + infos
        PdfPCell fRecu = cellPadded(7);
        fRecu.setBorderWidthTop(2f);
        fRecu.setBorderColorTop(VERT_FONCE);
        fRecu.setBorderWidthBottom(0); fRecu.setBorderWidthLeft(0); fRecu.setBorderWidthRight(0);
        fRecu.setHorizontalAlignment(Element.ALIGN_RIGHT);

        Paragraph pNumRecu = new Paragraph("N° " + paiement.getNumeroRecu(),
                new Font(Font.FontFamily.HELVETICA, 8, Font.BOLD, NOIR_TITRE));
        pNumRecu.setAlignment(Element.ALIGN_RIGHT);
        fRecu.addElement(pNumRecu);

        fRecu.addElement(p("Émis le : " + paiement.getDatePaiement()
                .format(DateTimeFormatter.ofPattern("dd/MM/yyyy")), F_SMALL));
        fRecu.addElement(p("ID Commerce : " + paiement.getCommerce().getId()
                .toString().substring(0, 8).toUpperCase(), F_SMALL));
        fRecu.addElement(p("Centre fiscal : " + paiement.getCommerce().getProvince().getNom(), F_SMALL));
        footer.addCell(fRecu);

        doc.add(footer);

        // ══ BANDES BAS ═════════════════════════════════════════════
        cb.setColorFill(OR);
        cb.rectangle(mL, 23, W - mL - mR, 2);
        cb.fill();
        cb.setColorFill(VERT_FONCE);
        cb.rectangle(mL, 18, W - mL - mR, 4);
        cb.fill();

        doc.close();

        // Sauvegarde
        Path dir = Paths.get(uploadDir, "recus");
        Files.createDirectories(dir);
        Path file = dir.resolve(paiement.getNumeroRecu() + ".pdf");
        try (FileOutputStream fos = new FileOutputStream(file.toFile())) {
            fos.write(baos.toByteArray());
        }

        return baos.toByteArray();
    }

    // ── Helpers ──────────────────────────────────────────────────

    private void addHRule(PdfContentByte cb, float mL, float H, float mT, float W, float mR, float offset) {
        cb.setColorFill(VERT_MID);
        cb.rectangle(mL, H - mT - offset, W - mL - mR, 1.5f);
        cb.fill();
        cb.setColorFill(OR);
        cb.rectangle(mL, H - mT - offset - 2.5f, W - mL - mR, 1f);
        cb.fill();
    }

    private PdfPCell noBorder() {
        PdfPCell c = new PdfPCell();
        c.setBorder(Rectangle.NO_BORDER);
        c.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return c;
    }

    private PdfPCell cellPadded(int pad) {
        PdfPCell c = new PdfPCell();
        c.setBorderColor(GRIS_BORDURE);
        c.setBorderWidth(0.5f);
        c.setPadding(pad);
        return c;
    }

    private Paragraph spacer() {
        Paragraph p = new Paragraph(" ");
        p.setSpacingBefore(2);
        p.setSpacingAfter(2);
        return p;
    }

    private Paragraph p(String text, Font font) {
        return new Paragraph(text, font);
    }

    private Paragraph labelValeur(String labelMg, String labelFr, String valeur) {
        Paragraph p = new Paragraph();
        p.add(new Chunk(labelMg + "\n", F_LABEL_MG));
        if (labelFr != null && !labelFr.isEmpty()) {
            p.add(new Chunk(labelFr + "\n", F_LABEL));
        }
        p.add(new Chunk(valeur != null ? valeur : "—", F_VALEUR));
        p.setSpacingBefore(1);
        return p;
    }

    private Paragraph labelValeurCenter(String label, String valeur) {
        Paragraph p = new Paragraph();
        p.setAlignment(Element.ALIGN_CENTER);
        p.add(new Chunk(label + "\n", F_LABEL));
        p.add(new Chunk(valeur != null ? valeur : "—", F_VALEUR));
        p.setSpacingBefore(1);
        return p;
    }
}