import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "../../lib/supabase-admin";

function isAdmin(request: NextRequest) {
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionCookie = request.cookies.get("drey_admin_auth")?.value;

  if (!adminPassword || !sessionCookie) return false;

  const expected = createHmac("sha256", adminPassword)
    .update("drey-admin-session")
    .digest();

  let received: Buffer;
  try {
    received = Buffer.from(sessionCookie, "hex");
  } catch {
    return false;
  }

  return received.length === expected.length && timingSafeEqual(received, expected);
}

const statutsAutorises = [
  "Colis reçu en Chine",
  "Colis en préparation",
  "Expédié de Chine",
  "En transit",
  "Arrivé en RDC",
  "Disponible pour le retrait à Lubumbashi",
  "Livré au client",
];

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: "Accès administrateur requis. Veuillez vous reconnecter." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const tracking = body.tracking?.trim();
    const client = body.client?.trim();
    const status = body.status;

    if (!tracking || !client || !status) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs." },
        { status: 400 }
      );
    }

    if (!statutsAutorises.includes(status)) {
      return NextResponse.json(
        { error: "Statut invalide." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("colis")
      .insert({
        numero_suivi: tracking,
        nom_client: client,
        statut: status,
      })
      .select()
      .single();

    if (error) {
      console.error("Erreur Supabase :", error.message);
      return NextResponse.json(
        { error: "Impossible d'enregistrer ce colis." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Colis enregistré !",
      colis: data,
    });
  } catch (error) {
    console.error("Erreur API :", error);
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: "Accès administrateur requis. Veuillez vous reconnecter." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const tracking = body.tracking?.trim();
    const status = body.status;

    if (!tracking || !statutsAutorises.includes(status)) {
      return NextResponse.json(
        { error: "Numéro de suivi ou statut invalide." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("colis")
      .update({
        statut: status,
        derniere_mise_a_jour: new Date().toISOString(),
      })
      .eq("numero_suivi", tracking)
      .select()
      .single();

    if (error) {
      console.error("Erreur modification :", error.message);
      return NextResponse.json(
        { error: "Impossible de modifier le colis." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Statut du colis modifié avec succès !",
      colis: data,
    });
  } catch (error) {
    console.error("Erreur modification API :", error);
    return NextResponse.json(
      { error: "Erreur lors de la modification." },
      { status: 500 }
    );
  }
}
