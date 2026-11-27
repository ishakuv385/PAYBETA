import React, { useState } from 'react';
import {
  Plus,
  GripVertical,
  ShieldCheck,
  AlertTriangle,
  Ban,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PspBadge } from '../components/ui/PspBadge';
import { Modal } from '../components/ui/Modal';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { PspCode, RoutingRule } from '../types';

export const RulesPage: React.FC = () => {
  const { rules, toggleRuleStatus, addRoutingRule } = useOrchestrator();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const [ruleName, setRuleName] = useState('USSD Micro-Ticket Rail');
  const [conditionLabel, setConditionLabel] = useState('Amount < ₦10,000');
  const [conditionDetail, setConditionDetail] = useState('Routes small USSD & transfer checkouts to lowest flat-fee switch');
  const [selectedPsps, setSelectedPsps] = useState<PspCode[]>(['B', 'D']);
  const [action, setAction] = useState<RoutingRule['action']>('Smart Route');

  const togglePspChoice = (code: PspCode) => {
    setSelectedPsps((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    addRoutingRule({
      name: ruleName,
      conditionLabel,
      conditionDetail,
      psps: selectedPsps,
      action,
      status: 'Active',
    });
    setModalOpen(false);
    showToast('Routing rule added', `${ruleName} appended to active priority table.`, 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Routing Rules & Safety Policy"
        subtitle="Declarative PSP selection rules governed by PayBeta's non-double-charge safety constraints"
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setModalOpen(true)}
          >
            Create Routing Rule
          </Button>
        }
      />

      {/* PayBeta Routing Safety Rules (Section 3B of Spec) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <Card padding="sm" className="border-l-4 border-l-[#109E6C]">
          <div className="flex items-center gap-2 font-bold text-[#111927] mb-1">
            <CheckCircle2 className="w-4 h-4 text-[#109E6C]" />
            <span>Confirmed Success</span>
          </div>
          <p className="text-[#52606D] leading-relaxed">
            Lock payment intent immediately via idempotency key. Never dispatch a second charge request.
          </p>
        </Card>

        <Card padding="sm" className="border-l-4 border-l-[#0E535B]">
          <div className="flex items-center gap-2 font-bold text-[#111927] mb-1">
            <ShieldCheck className="w-4 h-4 text-[#0E535B]" />
            <span>Confirmed Gateway Failure</span>
          </div>
          <p className="text-[#52606D] leading-relaxed">
            Upstream HTTP 502/503 prior to debit allows safe failover to secondary PSP, subject to card-network rules.
          </p>
        </Card>

        <Card padding="sm" className="border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2 font-bold text-[#111927] mb-1">
            <Ban className="w-4 h-4 text-amber-600" />
            <span>Unknown Outcome (Timeout)</span>
          </div>
          <p className="text-[#52606D] leading-relaxed">
            <strong>Never blind-retry!</strong> Keep state in <code>PENDING</code> and query <code>verifyPayment(reference)</code> first.
          </p>
        </Card>
      </div>

      {/* Full Priority Rules Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-[#EEF3F5]">
          <CardHeader
            title="Active Priority Evaluation Table"
            subtitle="Evaluated top-to-bottom for every incoming payment intent"
            className="mb-0"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAFCFD] text-[#64748B] border-b border-[#EEF3F5] font-medium">
                <th className="py-3 px-5 w-20">Priority</th>
                <th className="py-3 px-4">Rule Name & Rationale</th>
                <th className="py-3 px-4">Conditions</th>
                <th className="py-3 px-4">Eligible PSPs</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-[#F9FBFC] transition-colors">
                  <td className="py-4 px-5 font-mono font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <GripVertical className="w-3.5 h-3.5 text-[#94A3B8]" />
                      #{rule.priority}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-semibold text-[#111927]">{rule.name}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{rule.conditionDetail}</p>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#E5F4F7] text-[#0E535B]">
                      {rule.conditionLabel}
                    </span>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {rule.psps.map((c) => (
                        <PspBadge key={c} code={c} size="sm" />
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-4 font-medium text-[#334155] whitespace-nowrap">
                    {rule.action}
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        toggleRuleStatus(rule.id);
                        showToast('Rule updated', `${rule.name} status toggled.`, 'info');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                        rule.status === 'Active'
                          ? 'bg-[#ECFDF5] text-[#067647] border-[#ABEFC6]'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          rule.status === 'Active' ? 'bg-[#109E6C]' : 'bg-slate-400'
                        }`}
                      />
                      <span>{rule.status}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Rule Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Orchestration Rule"
        description="Add a prioritized routing policy to the PayBeta decision engine"
      >
        <form onSubmit={handleCreateRule} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#111927] mb-1">Rule Name</label>
            <input
              type="text"
              required
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl text-[#111927] focus:border-[#0E535B] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#111927] mb-1">Condition Expression</label>
            <input
              type="text"
              required
              value={conditionLabel}
              onChange={(e) => setConditionLabel(e.target.value)}
              className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl text-[#111927] focus:border-[#0E535B] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#111927] mb-1">Policy Description</label>
            <input
              type="text"
              required
              value={conditionDetail}
              onChange={(e) => setConditionDetail(e.target.value)}
              className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl text-[#111927] focus:border-[#0E535B] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#111927] mb-1.5">Eligible Target PSPs</label>
            <div className="flex items-center gap-2">
              {(['A', 'B', 'C', 'D'] as PspCode[]).map((code) => {
                const active = selectedPsps.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => togglePspChoice(code)}
                    className={`px-3 py-2 rounded-xl border flex items-center gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#E7F2F4] border-[#0E535B] font-semibold'
                        : 'bg-white border-[#E2E8EC] opacity-60'
                    }`}
                  >
                    <PspBadge code={code} size="xs" />
                    <span>PSP {code}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#111927] mb-1">Orchestrator Action</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as RoutingRule['action'])}
              className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl bg-white text-[#111927]"
            >
              <option value="Smart Route">Smart Route</option>
              <option value="Failover">Failover (Confirmed Failures Only)</option>
              <option value="Safe Hold & Verify">Safe Hold & Verify (On Timeout)</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
