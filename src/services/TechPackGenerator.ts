import { jsPDF } from 'jspdf';
import { DesignComposition } from '../types/atelier';

interface TechPackData {
    composition: DesignComposition;
    imageUrl: string | null;
    schematicUrl: string | null;
    narrative: string | null;
    techPackSpecs: any;
}

export const generatePDFDossier = async (data: TechPackData): Promise<void> => {
    const doc = new jsPDF();
    const { composition, imageUrl, schematicUrl, narrative, techPackSpecs } = data;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // --- PAGE 1: THE REVEAL ---

    // Header
    doc.setFont("times", "bold");
    doc.setFontSize(24);
    doc.setTextColor(40, 40, 40);
    doc.text("ALEJANDRA IN DESIGN", pageWidth / 2, 20, { align: "center" });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text("MANUFACTURING DOSSIER & SPECIFICATION SHEET", pageWidth / 2, 28, { align: "center" });

    // Date / ID
    doc.setFontSize(8);
    const dateStr = new Date().toLocaleDateString();
    doc.text(`DATE: ${dateStr}`, 15, 35);
    doc.text(`REF ID: AID-${Math.floor(Math.random() * 10000)}`, pageWidth - 40, 35);

    doc.setDrawColor(200, 200, 200);
    doc.line(15, 38, pageWidth - 15, 38);

    // Main Concept Image
    if (imageUrl) {
        try {
            // Add image (assuming standard aspect ratio, adjust as needed)
            const imgProps = doc.getImageProperties(imageUrl);
            const imgRatio = imgProps.width / imgProps.height;
            const targetWidth = 100;
            const targetHeight = targetWidth / imgRatio;

            doc.addImage(imageUrl, 'JPEG', (pageWidth - targetWidth) / 2, 45, targetWidth, targetHeight);

            // Schematic (Side by side if exists, or below)
            if (schematicUrl) {
                const schemeProps = doc.getImageProperties(schematicUrl);
                const schemeRatio = schemeProps.width / schemeProps.height;
                const schemeWidth = 80;
                const schemeHeight = schemeWidth / schemeRatio;

                // Place schematic below concept
                doc.addImage(schematicUrl, 'PNG', (pageWidth - schemeWidth) / 2, 45 + targetHeight + 10, schemeWidth, schemeHeight);
            }
        } catch (e) {
            console.error("Error adding images to PDF", e);
            doc.text("[IMAGE LOAD ERROR]", pageWidth / 2, 80, { align: "center" });
        }
    }

    // Design Narrative
    if (narrative) {
        doc.setFont("times", "italic");
        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        // Position at bottom of page 1
        const splitText = doc.splitTextToSize(`"${narrative}"`, pageWidth - 40);
        doc.text(splitText, 20, pageHeight - 40);
    }

    // --- PAGE 2: TECHNICAL SPECIFICATIONS ---
    doc.addPage();

    doc.setFont("times", "bold");
    doc.setFontSize(16);
    doc.text("BILL OF MATERIALS & FABRICATION", 20, 20);

    let yPos = 40;
    const lineHeight = 10;
    const col1 = 30;
    const col2 = 90;

    // Helper to add rows
    const addRow = (label: string, value: string) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(label.toUpperCase(), col1, yPos);

        doc.setFont("times", "normal");
        doc.setTextColor(60, 60, 60);
        doc.text(value || "N/A", col2, yPos);
        yPos += lineHeight;
    };

    // Primary Gem
    if (composition.primaryGem) {
        doc.setFontSize(12);
        doc.setTextColor(184, 115, 51); // Bronze-ish
        doc.text("PRIMARY GEMSTONE", 20, yPos - 5);
        yPos += 5;

        addRow("Stone", composition.primaryGem.name);
        addRow("Variety", composition.primaryGemVariety || "Standard");
        addRow("Color", composition.primaryGemColor || "N/A");
        addRow("Cut", composition.primaryGemCut || "N/A");
        addRow("Size/Weight", composition.primaryGemSize || "N/A");
        yPos += 10;
    }

    // Metal
    if (composition.metal) {
        doc.setFontSize(12);
        doc.setTextColor(184, 115, 51);
        doc.text("METALLURGY", 20, yPos - 5);
        yPos += 5;

        addRow("Material", composition.metal.name);
        addRow("Tone", composition.metal.tone);
        addRow("Surface Finish", composition.finish || "Polished");
        yPos += 10;
    }

    // Construction
    doc.setFontSize(12);
    doc.setTextColor(184, 115, 51);
    doc.text("CONSTRUCTION", 20, yPos - 5);
    yPos += 5;

    addRow("Category", composition.type || "N/A");
    addRow("Architecture", composition.style || "N/A");
    if (composition.construction) addRow("Method", composition.construction.name);
    if (composition.claspType) addRow("Mechanics", composition.claspType);

    // Additional Gems (The Builder)
    if (composition.additionalGems.length > 0) {
        yPos += 10;
        doc.setFontSize(12);
        doc.setTextColor(184, 115, 51);
        doc.text("GEM BUILDER SEQUENCE", 20, yPos - 5);
        yPos += 5;

        composition.additionalGems.forEach((cg, idx) => {
            const desc = [cg.gem.name, cg.cut, cg.color, cg.size].filter(Boolean).join(' - ');
            const label = cg.variety ? `${cg.variety} (Var)` : cg.gem.category;
            addRow(`Position ${idx + 1}`, `${desc} [${label}]`);
        });
    }

    // Manufacturing Notes (from AI)
    if (techPackSpecs?.manufacturingSpecs) {
        yPos += 15;
        doc.setFont("times", "bold");
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text("AI FABRICATION NOTES", 20, yPos);
        yPos += 10;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        const notes = doc.splitTextToSize(techPackSpecs.manufacturingSpecs, pageWidth - 40);
        doc.text(notes, 20, yPos);
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("Generated by AlejandraInDesign © 2026", pageWidth / 2, pageHeight - 10, { align: "center" });

    // Save
    doc.save(`AID_Dossier_${composition.type}_${Date.now()}.pdf`);
};
