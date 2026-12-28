"use client";

import { ClipboardList, Plus, ShoppingCart, Wallet } from "lucide-react";
import {
    QuickActionCard,
  type ActionCardTone,
} from "@/components/dashboard/QuickActionCard";
import { HighlightActionBanner as PromoBanner } from "./HighlightActionBanner";

export interface QuickActionItem {
  id: string;
  title: string;
  description: string;
  tone: ActionCardTone;
  href?: string;
  onClick?: () => void;
}

interface QuickActionsBarProps {
  onNewCycle?: () => void;
  onLogTracking?: () => void;
  onAddExpense?: () => void;
  onRecordSale?: () => void;
}

export function QuickActionsBar({
  onNewCycle,
  onLogTracking,
  onAddExpense,
  onRecordSale,
}: QuickActionsBarProps) {
  return (
    <section
      aria-label="Actions rapides"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12"
    >
      <div className="lg:col-span-2">
        <QuickActionCard
          title="Nouveau cycle"
          description="Démarrer un cycle"
          icon={Plus}
          tone="sage"
          onClick={onNewCycle}
        />
      </div>

      <div className="lg:col-span-2">
        <QuickActionCard
          title="Saisir un suivi"
          description="Enregistrer la mortalité"
          icon={ClipboardList}
          tone="slate"
          onClick={onLogTracking}
        />
      </div>

      <div className="lg:col-span-2">
        <QuickActionCard
          title="Ajouter une dépense"
          description="Suivre vos dépenses"
          icon={Wallet}
          tone="amber"
          onClick={onAddExpense}
        />
      </div>

      <div className="lg:col-span-2">
        <QuickActionCard
          title="Enregistrer une vente"
          description="Vendre vos volailles"
          icon={ShoppingCart}
          tone="ice"
          onClick={onRecordSale}
        />
      </div>

      <div className="sm:col-span-2 lg:col-span-4">
        <PromoBanner />
      </div>
    </section>
  );
}