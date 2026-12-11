import { permanentRedirect } from "next/navigation";

/** Ancienne URL des conditions d'utilisation (lien du pied de page) : redirige vers /cgu. */
export default function ConditionsRedirect(): never {
  permanentRedirect("/cgu");
}
