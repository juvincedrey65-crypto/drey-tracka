"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";

const trackingSteps = [
  "Colis reçu en Chine",
  "Colis en préparation",
  "Expédié de Chine",
  "En transit",
  "Arrivé en RDC",
  "Disponible pour le retrait à Lubumbashi",
  "Livré au client",
];

type Colis = {
  numero_suivi: string;
  statut: string;
  origine: string;
  destination: string;
  derniere_mise_a_jour: string;
};

export default function Home() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [colis, setColis] = useState<Colis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleTracking(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!trackingNumber.trim()) {
      setError("Veuillez entrer votre numéro de suivi.");
      setColis(null);
      return;
    }

    setLoading(true);
    setError("");
    setColis(null);

    try {
      const response = await fetch(
        `/api/tracking?numero=${encodeURIComponent(trackingNumber.trim())}`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Impossible de retrouver ce colis.");
        return;
      }

      setColis(data.colis);
    } catch {
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  const currentStep = colis ? trackingSteps.indexOf(colis.statut) : -1;
  const whatsappUrl = "https://wa.me/243842656805?text=Bonjour%20DREY%20TRACKA%2C%20j'ai%20besoin%20d'aide%20concernant%20mon%20colis.";

  return (
    <main className={styles.page}>
      <div className={styles.christmasBanner} role="note" aria-label="Décoration de Noël"><span aria-hidden="true">✦ ❄</span><strong>La magie de Noël s’invite chez DREY TRACKA</strong><span aria-hidden="true">❄ ✦</span></div>
      <header className={styles.header}>
        <a href="#" className={styles.brand} aria-label="DREY TRACKA accueil">
          <Image src="/drey-tracka-logo.svg" alt="Logo DREY TRACKA" width={210} height={82} priority />
        </a>
        <nav className={styles.nav} aria-label="Navigation principale">
          <a href="#suivi">Suivre un colis</a>
          <a href="#fonctionnement">Comment ça marche</a>
          <a className={styles.navContact} href={whatsappUrl} target="_blank" rel="noopener noreferrer">Nous contacter</a>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.tag}>CHINE <span>→</span> RÉPUBLIQUE DÉMOCRATIQUE DU CONGO</p>
          <h1>Votre colis,<br /><span>notre priorité.</span></h1>
          <p className={styles.description}>
            Suivez vos marchandises à chaque étape, de leur réception en Chine jusqu'à leur arrivée en RDC.
            Avec DREY TRACKA, gardez le contrôle de vos expéditions.
          </p>
          <a className={styles.heroButton} href="#suivi">Suivre mon colis <span>→</span></a>
          <div className={styles.trustLine}><span>●</span> Un suivi clair · Des informations accessibles · Un accompagnement dédié</div>
        </div>
        <div className={styles.routeCard} aria-hidden="true">
          <div className={styles.routeTop}><span>VOTRE EXPÉDITION</span><span className={styles.liveDot}>● EN SUIVI</span></div>
          <div className={styles.routePath}>
            <div className={styles.routePoint}><span className={styles.routeIcon}>🇨🇳</span><div><strong>Chine</strong><small>Point de départ</small></div></div>
            <div className={styles.routeLine}><span>✈</span></div>
            <div className={styles.routePoint}><span className={styles.routeIcon}>🇨🇩</span><div><strong>RDC</strong><small>Destination</small></div></div>
          </div>
          <div className={styles.routeBottom}>Chaque étape compte. Suivez votre colis en toute confiance.</div>
        </div>
      </section>

      <section className={styles.trackingSection} id="suivi">
        <div className={styles.sectionEyebrow}>SUIVI EN LIGNE</div>
        <h2>Où se trouve votre colis ?</h2>
        <p className={styles.sectionIntro}>Saisissez le numéro de suivi communiqué par DREY TRACKA.</p>
        <div className={styles.tracking}>
          <form onSubmit={handleTracking}>
            <label htmlFor="tracking-number">Numéro de suivi</label>
            <div className={styles.searchRow}>
              <input id="tracking-number" type="text" placeholder="Ex. : DREY005" value={trackingNumber}
                onChange={(e) => { setTrackingNumber(e.target.value); setColis(null); setError(""); }} />
              <button type="submit" disabled={loading}>{loading ? "Recherche..." : "Rechercher"}</button>
            </div>
          </form>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {colis && (
            <div className={styles.result}>
              <div className={styles.resultHeader}><div><small>NUMÉRO DE SUIVI</small><strong>{colis.numero_suivi}</strong></div><span className={styles.statusPill}>{colis.statut}</span></div>
              <div className={styles.resultDetails}>
                <p><span>Origine</span><strong>{colis.origine || "Chine"}</strong></p>
                <p><span>Destination</span><strong>{colis.destination || "RDC"}</strong></p>
                <p><span>Dernière mise à jour</span><strong>{colis.derniere_mise_a_jour ? new Date(colis.derniere_mise_a_jour).toLocaleString("fr-FR") : "Non renseignée"}</strong></p>
              </div>
              <h3>Progression de votre colis</h3>
              {currentStep >= 0 ? (
                <div className={styles.progressList}>
                  {trackingSteps.map((step, index) => (
                    <div className={styles.progressItem} key={step}>
                      <span className={index <= currentStep ? styles.progressDone : styles.progressPending}>{index < currentStep ? "✓" : index + 1}</span>
                      <span className={index === currentStep ? styles.progressCurrent : ""}>{step}</span>
                    </div>
                  ))}
                </div>
              ) : <p className={styles.error}>Statut actuel : {colis.statut}</p>}
            </div>
          )}
        </div>
      </section>

      <section className={styles.howSection} id="fonctionnement">
        <div className={styles.sectionEyebrow}>SIMPLE ET TRANSPARENT</div>
        <h2>Votre suivi, en quelques étapes</h2>
        <div className={styles.stepsGrid}>
          <article className={styles.stepCard}><span>01</span><div className={styles.stepIcon}>🔖</div><h3>Recevez votre numéro</h3><p>Un numéro de suivi unique vous est communiqué pour votre colis.</p></article>
          <article className={styles.stepCard}><span>02</span><div className={styles.stepIcon}>📍</div><h3>Consultez le suivi</h3><p>Entrez votre numéro sur cette page pour consulter le statut de l'expédition.</p></article>
          <article className={styles.stepCard}><span>03</span><div className={styles.stepIcon}>🤝</div><h3>Restez accompagné</h3><p>Notre équipe reste disponible si vous avez une question sur votre colis.</p></article>
        </div>
      </section>

      <section className={styles.contactSection}>
        <div><div className={styles.sectionEyebrow}>BESOIN D'ASSISTANCE ?</div><h2>Nous sommes là pour vous.</h2><p>Une question sur votre expédition ? Écrivez-nous directement sur WhatsApp.</p></div>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.whatsappButton}>Contacter sur WhatsApp <span>↗</span></a>
      </section>

      <footer className={styles.footer}>
        <Image src="/drey-tracka-logo.svg" alt="DREY TRACKA" width={145} height={58} />
        <p>Votre logistique, en toute confiance.</p>
        <small>© 2026 DREY TRACKA · Tous droits réservés.</small>
      </footer>
    </main>
  );
}
