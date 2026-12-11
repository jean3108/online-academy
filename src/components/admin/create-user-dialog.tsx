"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createUser } from "@/lib/admin/user-actions";
import { ActionForm, AField } from "./action-form";

export function CreateUserDialog() {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus aria-hidden className="size-4" /> Créer un compte
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Créer un compte</DialogTitle>
          <DialogDescription>Par exemple pour inviter un enseignant. Sans mot de passe saisi, un mot de passe provisoire est généré.</DialogDescription>
        </DialogHeader>
        <ActionForm action={createUser} submitLabel="Créer le compte" resetOnSuccess>
          <AField name="name" label="Nom complet" required>
            {(p) => <Input {...p} autoComplete="off" maxLength={80} />}
          </AField>
          <AField name="email" label="Adresse e-mail" required>
            {(p) => <Input {...p} type="email" autoComplete="off" />}
          </AField>
          <AField name="role" label="Rôle">
            {(p) => (
              <Select {...p} defaultValue="teacher">
                <option value="student">Étudiant</option>
                <option value="teacher">Enseignant</option>
                <option value="admin">Administrateur</option>
              </Select>
            )}
          </AField>
          <AField name="password" label="Mot de passe provisoire" hint="8 caractères minimum. Laissez vide pour en générer un.">
            {(p) => <Input {...p} type="text" autoComplete="off" spellCheck={false} />}
          </AField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="invite" className="size-4 accent-[var(--primary)]" />
            Envoyer les identifiants par e-mail
          </label>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
