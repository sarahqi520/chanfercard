import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CertCarousel from "@/components/CertCarousel";
import { companyInfo } from "@/lib/data";
import {
  Award,
  Users,
  Factory,
  Cog,
  Building2,
  Globe,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";
import PhotoGallery from "@/components/PhotoGallery";
import { teamPhotos, clientPhotos, mediaReady } from "@/lib/media";
import fs from "fs";
import path from "path";

function certAlt(fileName: string): string {
  const n = fileName.toLowerCase();
  if (n.includes("高新") || n.includes("high-tech")) return "National High-Tech Enterprise certificate, 2025";
  if (n.includes("2 ce") || n.includes("ce.jpg")) return "CE conformity certificate";
  if (n.includes("iso")) return "ISO 9001 quality management system certificate";
  if (n.includes("质量")) return "Quality management certificate";
  if (n.includes("发明专利")) return "Invention patent certificate for automated card packaging machinery";
  if (n.includes("外观设计")) return "Design patent certificate for card packaging equipment";
  if (n.includes("实用新型") || n.includes("实新")) return "Utility model patent certificate for card packaging machinery";
  return "Patent certificate for automated card packaging equipment";
}

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const meta = dict.meta as Record<string, string>;
  const baseUrl = "https://chanfercard.com";
  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[l] = `${baseUrl}/${l}/about`;
  }
  languages["x-default"] = `${baseUrl}/en/about`;
  const title = meta.aboutTitle ?? "About CHANFER | 15 Years in Operation, 25+ Years of Team Experience";
  const description = meta.aboutDescription ?? "";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `${baseUrl}/${locale}/about`,
      images: [
        {
          url: `${baseUrl}/images/og/og-image-${locale}.jpg`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${baseUrl}/images/og/og-image-${locale}.jpg`],
    },
    alternates: {
      canonical: `${baseUrl}/${locale}/about`,
      languages,
    },
  };
}

export default async function AboutPage({ params }: Props) {
  const { lang } = await params;
  const locale = lang as Locale;
  const dict = await getDictionary(locale);

  const about = dict.about as Record<string, string>;
  const overview = about.overview as unknown as Record<string, string>;
  const overviewEquipment = overview.equipment as unknown as Record<string, string>;
  const overviewContract = overview.contract as unknown as Record<string, string>;
  const stats = about.stats as unknown as Record<string, string>;
  const milestones = about.milestones as unknown as Record<string, string>;
  const certs = about.certifications as unknown as Record<string, unknown>;
  const highTech = certs.highTech as unknown as Record<string, string>;
  const srdi = certs.srdi as unknown as Record<string, string>;
  const iso = certs.iso as unknown as Record<string, string>;
  const ce = certs.ce as unknown as Record<string, string>;
  const sinceTemplate = certs.since as string;
  const facilities = about.facilities as unknown as Record<string, string>;
  const guangzhou = facilities.guangzhou as unknown as Record<string, string>;
  const dongguan = facilities.dongguan as unknown as Record<string, string>;

  // E-E-A-T additions (gracefully skip on locales without these keys)
  const promise = (about as any).promise as Record<string, any> | undefined;
  const rnd = (about as any).rnd as Record<string, any> | undefined;
  const casesSec = (about as any).cases as Record<string, any> | undefined;

  const statsList = [
    {
      icon: <Award className="w-6 h-6" />,
      value: companyInfo.patents,
      label: stats.patents,
      sub: stats.patentsSub,
    },
    {
      icon: <Users className="w-6 h-6" />,
      value: companyInfo.clients,
      label: stats.clients,
      sub: stats.clientsSub,
    },
    {
      icon: <Factory className="w-6 h-6" />,
      value: companyInfo.experience + " Yrs",
      label: stats.experience,
      sub: stats.experienceSub,
    },
    {
      icon: <Cog className="w-6 h-6" />,
      value: "100+",
      label: stats.team,
      sub: stats.teamSub,
    },
    {
      icon: <Globe className="w-6 h-6" />,
      value: "3",
      label: stats.branches,
      sub: stats.branchesSub,
    },
    {
      icon: <ShieldCheck className="w-6 h-6" />,
      value: "4",
      label: stats.certs,
      sub: stats.certsSub,
    },
  ];

  const certList = [
    { title: highTech.title, year: "2018", desc: highTech.desc },
    { title: srdi.title, year: "2023", desc: srdi.desc },
    { title: iso.title, year: "2022", desc: iso.desc },
    { title: ce.title, year: "2020", desc: ce.desc },
  ];

  // Load individual cert images from public/images/company/certs/
  const certsDir = path.join(process.cwd(), "public/images/company/certs");
  let certImages: { src: string; alt: string }[] = [];
  try {
    const files = fs.readdirSync(certsDir);
    certImages = files
      .filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f))
      .sort()
      .map((f) => ({
        src: `/images/company/certs/${f}`,
        alt: certAlt(f),
      }));
  } catch {
    // directory empty or not found — fall back to single overview image
  }

  // If no individual images, use the overview image as single slide
  if (certImages.length === 0) {
    certImages = [
      {
        src: "/images/company/certifications.png",
        alt: "CHANFER Certifications",
      },
    ];
  }

  const baseUrl = "https://chanfercard.com";
  const aboutTitle = (dict.meta as Record<string, string>).aboutTitle ?? "About CHANFER";
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/${locale}` },
      { "@type": "ListItem", position: 2, name: aboutTitle, item: `${baseUrl}/${locale}/about` },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header dict={dict} locale={locale} />

      <main className="flex-1">
        {/* Page header */}
        <section className="relative bg-muted hero-pattern overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/banner-inner.jpg?v=20261125"
            alt=""
            fill
            className="object-cover object-center"
            style={{ objectPosition: "center 46%" }}
            unoptimized
            priority
          />
        </div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20">
            <h1 className="text-3xl md:text-5xl font-bold">
              {about.title1}{" "}
              <span className="gradient-text">{about.title2}</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-3xl">
              {about.description}
            </p>
          </div>
        </section>

        {/* Company overview */}
        <section className="py-12 md:py-20">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-6">
                  {overview.title}
                </h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p dangerouslySetInnerHTML={{ __html: overview.intro1 }} />
                  <p>{overview.intro2}</p>
                  {/* Group structure */}
                  <div className="mt-4 p-5 rounded-xl border border-border bg-muted/40">
                    <div className="text-sm font-semibold mb-3">One group, two entities · 一个集团，两个实体</div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-card border border-border">
                        <div className="text-xs text-primary font-medium mb-1">PARENT COMPANY · MANUFACTURING</div>
                        <div className="text-sm font-semibold leading-snug mb-1">Dongguan Chanfer Intelligent Packing Technology Co., Ltd</div>
                        <p className="text-xs text-muted-foreground leading-relaxed">Founded 2011 · R&amp;D and manufacturing base · 100+ patents</p>
                      </div>
                      <div className="p-4 rounded-lg bg-card border border-border">
                        <div className="text-xs text-primary font-medium mb-1">SUBSIDIARY · INTERNATIONAL SALES</div>
                        <div className="text-sm font-semibold leading-snug mb-1">Guangzhou Chanfer Intelligent Equipment Co., Ltd</div>
                        <p className="text-xs text-muted-foreground leading-relaxed">Established 2025 · International sales and project integration</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-3">Both entities operate under one CHANFER brand — one contract, one accountable partner from design to commissioning.</p>
                  </div>
                </div>

                {/* Two divisions */}
                <div className="mt-6 mb-8 grid gap-4">
                  <div className="p-5 rounded-xl border border-border bg-card">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <Factory size={20} />
                      </div>
                      <h3 className="font-bold text-lg">
                        {overviewEquipment.title}
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {overviewEquipment.desc}
                    </p>
                  </div>

                  <div className="p-5 rounded-xl border border-border bg-card">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent-dark flex items-center justify-center">
                        <Building2 size={20} />
                      </div>
                      <h3 className="font-bold text-lg">
                        {overviewContract.title}
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {overviewContract.desc}
                    </p>
                  </div>
                </div>

                {/* Stats — moved up next to company intro */}
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  {statsList.map((stat, i) => (
                    <div
                      key={i}
                      className="p-4 md:p-5 rounded-xl border border-border bg-card card-hover"
                    >
                      <div className="text-primary mb-1.5">{stat.icon}</div>
                      <div className="text-xl md:text-2xl font-bold">{stat.value}</div>
                      <div className="text-xs md:text-sm font-medium">{stat.label}</div>
                      <div className="text-[11px] md:text-xs text-muted-foreground mt-0.5">
                        {stat.sub}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Factory photo */}
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden border border-border bg-muted">
                  <Image
                    src="/images/company/factory-showcase.png"
                    alt="CHANFER Factory - Manufacturing Facility and Office Building"
                    width={1050}
                    height={850}
                    className="w-full h-auto object-cover"
                    unoptimized
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-border bg-muted">
                  <Image
                    src="/images/company/intro-area.png"
                    alt="CHANFER Company Introduction - Equipment & Service Overview"
                    width={2200}
                    height={1420}
                    className="w-full h-auto object-cover"
                    unoptimized
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-border bg-muted">
                  <Image
                    src={locale === "zh" ? "/images/company/workshop-four-zh.jpg" : "/images/company/workshop-four-clean.jpg"}
                    alt="CHANFER Workshop - In-house Assembly and Testing Facility"
                    width={790}
                    height={locale === "zh" ? 869 : 619}
                    className="w-full h-auto object-cover"
                    unoptimized
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="py-12 md:py-20 bg-muted">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              {milestones.title}
            </h2>
            <div className="rounded-xl overflow-hidden border border-border shadow-sm">
              <Image
                src="/images/company/timeline.jpg"
                alt="CHANFER Development Milestones - From 2011 to 2025"
                width={1920}
                height={860}
                className="w-full h-auto object-cover"
                unoptimized
              />
            </div>
          </div>
        </section>

        {/* Team Culture — link to dedicated subpage */}
        <section className="py-12 md:py-16 bg-muted">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-background">
              <div className="grid md:grid-cols-2 items-center">
                <div className="relative h-64 md:h-full min-h-[280px]">
                  <Image
                    src="/images/company/team/team-01.jpg"
                    alt="CHANFER team building group photo"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="p-8 md:p-12">
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">{(dict.teamPage as Record<string, any>)?.entry?.title || "Meet Our Team"}</h2>
                  <p className="text-muted-foreground mb-6 leading-relaxed">{(dict.teamPage as Record<string, any>)?.entry?.description || ""}</p>
                  <Link
                    href={`/${locale}/about/team`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-primary font-semibold rounded-lg hover:bg-accent-dark transition-colors"
                  >
                    {(dict.teamPage as Record<string, any>)?.entry?.button || "View team photos"} →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* Certifications */}
        <section className="py-12 md:py-20">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              {certs.title as string}
            </h2>

            {/* Certifications carousel */}
            <div className="mb-10">
              <CertCarousel images={certImages} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {certList.map((cert, i) => (
                <div
                  key={i}
                  className="p-6 rounded-xl border border-border bg-card text-center card-hover"
                >
                  <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                    <Award size={24} />
                  </div>
                  <h3 className="font-bold text-sm">{cert.title}</h3>
                  <p className="text-xs text-primary font-medium mt-1">
                    {sinceTemplate.replace("{year}", cert.year)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {cert.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our Customers — Client photos */}
        {mediaReady.clientPhotos && (
          <PhotoGallery
            photos={clientPhotos}
            title={(dict.media as Record<string, string>)?.globalCustomersTitle ?? "Our Customers"}
            subtitle={
              (dict.media as Record<string, string>)?.globalCustomersSubtitle ??
              "Meeting customers around the world — at trade shows, factory visits, and on-site installations."
            }
            variant="clients"
          />
        )}

        {/* Two locations */}
        <section className="py-12 md:py-20 bg-muted">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              {facilities.title as string}
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Guangzhou */}
              <div className="p-6 rounded-xl border border-border bg-card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{guangzhou.title as string}</h3>
                    <p className="text-xs text-muted-foreground">
                      {guangzhou.subtitle as string}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <strong>{facilities.address}:</strong> {companyInfo.address.street},{" "}
                    {companyInfo.address.district}, {companyInfo.address.city},{" "}
                    {companyInfo.address.province}, {companyInfo.address.country}
                  </p>
                  <p>
                    <strong>{facilities.phone}:</strong> {companyInfo.contact.phone}
                  </p>
                  <p>
                    <strong>{facilities.mobile}:</strong> {companyInfo.contact.mobile}
                  </p>
                  <p>
                    <strong>{facilities.email}:</strong> {companyInfo.contact.email}
                  </p>
                </div>
              </div>

              {/* Dongguan */}
              <div className="p-6 rounded-xl border border-border bg-card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent-dark flex items-center justify-center">
                    <Factory size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{dongguan.title as string}</h3>
                    <p className="text-xs text-muted-foreground">
                      {dongguan.subtitle as string}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <strong>{facilities.address}:</strong>{" "}
                    {companyInfo.dongguanAddress.street},{" "}
                    {companyInfo.dongguanAddress.district},{" "}
                    {companyInfo.dongguanAddress.city},{" "}
                    {companyInfo.dongguanAddress.province},{" "}
                    {companyInfo.dongguanAddress.country}
                  </p>
                  <p>
                    <strong>{facilities.phone}:</strong> {companyInfo.contact.dongguanPhone}
                  </p>
                  <p>
                    <strong>{facilities.facility}:</strong> 12,000m² production area with
                    5,000m² cleanroom
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* E-E-A-T: Service commitments & quality assurance */}
        {promise && (
          <section className="py-12 md:py-20">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
                {promise.title}
              </h2>
              <p className="text-center text-muted-foreground max-w-3xl mx-auto mb-12">
                {promise.subtitle}
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {promise.items.map((it: any, i: number) => (
                  <div
                    key={i}
                    className="p-6 rounded-xl border border-border bg-card text-center card-hover"
                  >
                    <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                      <ShieldCheck size={24} />
                    </div>
                    <h3 className="font-bold text-base mb-2">{it.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {it.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* E-E-A-T: R&D and manufacturing capability */}
        {rnd && (
          <section className="py-12 md:py-20 bg-muted">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
                {rnd.title}
              </h2>
              <p className="text-center text-muted-foreground max-w-3xl mx-auto mb-12">
                {rnd.intro}
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                {rnd.points.map((p: any, i: number) => (
                  <div
                    key={i}
                    className="p-6 rounded-xl border border-border bg-card card-hover"
                  >
                    <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <Cog size={22} />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{p.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* E-E-A-T: Customer success story */}
        {casesSec && (
          <section className="py-12 md:py-20">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
                {casesSec.title}
              </h2>
              <div className="grid gap-6">
                {casesSec.items.map((c: any, i: number) => (
                  <div
                    key={i}
                    className="p-8 rounded-xl border border-border bg-card card-hover"
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                        {c.industry}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-accent/10 text-accent-dark text-sm font-medium">
                        {c.region}
                      </span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-2 text-sm text-muted-foreground">
                          {c.challengeLabel}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {c.challenge}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 text-sm text-primary">
                          {c.resultLabel}
                        </h4>
                        <p className="text-sm leading-relaxed font-medium">
                          {c.result}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

      </main>

      <Footer dict={dict} locale={locale} />
    </div>
  );
}
