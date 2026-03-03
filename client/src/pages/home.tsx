import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mentorritFormSchema, type MentorritForm } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import dhlLogoPath from "@assets/DHL_Logo_BF_rgb_1772546445469.png";
import { FileText, Download, RotateCcw, Loader2 } from "lucide-react";

const STORAGE_KEY = "dhl-mentorrit-form";
const STORAGE_TTL = 24 * 60 * 60 * 1000;

function loadSavedForm(): Partial<MentorritForm> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved.timestamp || Date.now() - saved.timestamp > STORAGE_TTL) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return saved.data;
  } catch {
    return null;
  }
}

function saveForm(data: Partial<MentorritForm>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {}
}

const FORM_SECTIONS = [
  { key: "inladen" as const, label: "Inladen" },
  { key: "rijdenvaardigheid" as const, label: "Rijvaardigheid" },
  { key: "navigeren" as const, label: "Navigeren" },
  { key: "bezorgen" as const, label: "Bezorgen" },
  { key: "aandachtspunten" as const, label: "Aandachtspunten" },
  { key: "feedbackMentor" as const, label: "Feedback mentor" },
  { key: "extra" as const, label: "Extra" },
];

export default function Home() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const saved = loadSavedForm();

  const form = useForm<MentorritForm>({
    resolver: zodResolver(mentorritFormSchema),
    defaultValues: {
      naamMentor: saved?.naamMentor || "",
      naamChauffeur: saved?.naamChauffeur || "",
      ritnummer: saved?.ritnummer || "",
      inladen: saved?.inladen || "",
      rijdenvaardigheid: saved?.rijdenvaardigheid || "",
      navigeren: saved?.navigeren || "",
      bezorgen: saved?.bezorgen || "",
      aandachtspunten: saved?.aandachtspunten || "",
      feedbackMentor: saved?.feedbackMentor || "",
      extra: saved?.extra || "",
    },
  });

  useEffect(() => {
    const subscription = form.watch((values) => {
      saveForm(values as Partial<MentorritForm>);
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const handleGenerate = async (data: MentorritForm) => {
    const hasContent = Object.values(data).some((v) => v && v.trim().length > 0);
    if (!hasContent) {
      toast({
        title: "Vul minimaal 1 veld in",
        description: "Je moet minimaal 1 veld invullen om een PDF te genereren.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("PDF generatie mislukt");
      }

      const blob = await response.blob();
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

      toast({
        title: "PDF gegenereerd",
        description: "Je kunt het verslag nu bekijken en downloaden.",
      });
    } catch {
      toast({
        title: "Fout",
        description: "Er is iets misgegaan bij het genereren van de PDF.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    form.reset({
      naamMentor: "",
      naamChauffeur: "",
      ritnummer: "",
      inladen: "",
      rijdenvaardigheid: "",
      navigeren: "",
      bezorgen: "",
      aandachtspunten: "",
      feedbackMentor: "",
      extra: "",
    });
    localStorage.removeItem(STORAGE_KEY);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    toast({
      title: "Formulier leeggemaakt",
      description: "Alle velden zijn gereset.",
    });
  };

  const handleDownload = () => {
    if (!pdfUrl) return;
    const a = document.createElement("a");
    a.href = pdfUrl;
    const date = new Date().toISOString().slice(0, 10);
    const chauffeur = form.getValues("naamChauffeur")?.trim();
    const namePart = chauffeur ? `_${chauffeur.replace(/\s+/g, "_")}` : "";
    a.download = `DHL_Mentorrit_Verslag${namePart}_${date}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-[#FFCC00] border-b-4 border-[#D40511] sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <img src={dhlLogoPath} alt="DHL Logo" className="h-10 sm:h-12" data-testid="img-dhl-logo" />
            <div className="h-8 w-px bg-[#D40511]/30" />
            <h1 className="text-lg sm:text-xl font-bold text-[#D40511] tracking-tight leading-none" data-testid="text-title">
              Mentorritverslag
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-1/2 xl:w-5/12">
            <Card className="border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-5">
                <FileText className="h-5 w-5 text-[#D40511]" />
                <h2 className="text-lg font-semibold text-foreground" data-testid="text-form-heading">Verslagformulier</h2>
              </div>

              <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="naamMentor" className="text-sm font-medium">Naam mentor</Label>
                    <Input
                      id="naamMentor"
                      placeholder="Naam van de mentor"
                      {...form.register("naamMentor")}
                      data-testid="input-naam-mentor"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="naamChauffeur" className="text-sm font-medium">Naam chauffeur</Label>
                    <Input
                      id="naamChauffeur"
                      placeholder="Naam van de chauffeur"
                      {...form.register("naamChauffeur")}
                      data-testid="input-naam-chauffeur"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ritnummer" className="text-sm font-medium">Ritnummer</Label>
                    <Input
                      id="ritnummer"
                      placeholder="Ritnummer"
                      {...form.register("ritnummer")}
                      data-testid="input-ritnummer"
                    />
                  </div>
                </div>

                <div className="h-px bg-border" />

                {FORM_SECTIONS.map((section) => (
                  <div key={section.key} className="space-y-1.5">
                    <Label htmlFor={section.key} className="text-sm font-medium">
                      {section.label}
                    </Label>
                    <Textarea
                      id={section.key}
                      placeholder={`Beschrijf ${section.label.toLowerCase()}...`}
                      className="min-h-[120px] resize-y"
                      {...form.register(section.key)}
                      data-testid={`textarea-${section.key}`}
                    />
                  </div>
                ))}

                <div className="flex flex-wrap gap-3 pt-3">
                  <Button
                    type="submit"
                    disabled={isGenerating}
                    className="bg-[#D40511] text-white flex-1 sm:flex-none"
                    data-testid="button-generate"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Bezig...
                      </>
                    ) : (
                      <>
                        <FileText className="mr-2 h-4 w-4" />
                        Genereer PDF
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    data-testid="button-reset"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Leegmaken
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          <div className="w-full lg:w-1/2 xl:w-7/12 lg:sticky lg:top-[76px] lg:self-start">
            {pdfUrl ? (
              <Card className="border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h2 className="text-lg font-semibold text-foreground" data-testid="text-preview-heading">Preview</h2>
                  <Button
                    onClick={handleDownload}
                    className="bg-[#D40511] text-white"
                    data-testid="button-download"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </Button>
                </div>
                <div className="rounded-md border border-border bg-white" style={{ height: "calc(100vh - 200px)", minHeight: "500px" }}>
                  <iframe
                    src={pdfUrl}
                    className="w-full h-full rounded-md"
                    title="PDF Preview"
                    data-testid="iframe-preview"
                  />
                </div>
              </Card>
            ) : (
              <Card className="border border-border bg-card p-8 flex flex-col items-center justify-center text-center" style={{ minHeight: "400px" }}>
                <div className="bg-[#FFCC00]/20 rounded-full p-6 mb-4">
                  <FileText className="h-12 w-12 text-[#D40511]" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-empty-state">Nog geen preview</h3>
                <p className="text-muted-foreground text-sm max-w-xs">
                  Vul het formulier in en klik op "Genereer PDF" om een preview van het verslag te zien.
                </p>
              </Card>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-border">
        <p className="text-xs text-muted-foreground text-center" data-testid="text-disclaimer">
          PDF's worden niet opgeslagen op de server. Na het genereren is de PDF alleen beschikbaar in je browser. Formuliergegevens worden tijdelijk (max. 24 uur) lokaal in je browser bewaard.
        </p>
      </footer>
    </div>
  );
}
