import React, { useState } from 'react';
import { Users, Plus, Edit2, Trash2, Check, Bell, Info } from 'lucide-react';

export default function ContactsScreen({
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('Family');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', relation: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddContact({
      name: name.trim(),
      phone: phone.trim(),
      relation: relation.trim() || 'Trusted Contact',
      notify: true
    });
    setName('');
    setPhone('');
    setRelation('Family');
  };

  const startEdit = (contact) => {
    setEditingId(contact.id);
    setEditForm({ name: contact.name, phone: contact.phone, relation: contact.relation });
  };

  const saveEdit = (id) => {
    if (!editForm.name.trim() || !editForm.phone.trim()) return;
    onUpdateContact(id, {
      name: editForm.name.trim(),
      phone: editForm.phone.trim(),
      relation: editForm.relation.trim() || 'Trusted Contact'
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <strong>Simulated Notification Mode:</strong> External SMS / WhatsApp gateways are not
            configured in this prototype. Selected contacts receive a{' '}
            <strong>simulated demo alert</strong> logged locally and on the demo server.
          </div>
        </div>
      </div>

      {/* Add Contact Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Users className="h-5 w-5 text-red-600" />
          <span>Emergency Contacts</span>
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Add trusted family members or friends who should be notified during an emergency.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contact Name"
            required
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            required
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none"
          />
          <input
            type="text"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder="Relation (e.g. Mother)"
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Contact</span>
          </button>
        </div>
      </form>

      {/* Contact List */}
      <div className="space-y-3">
        {contacts.map((contact) => {
          const isEditing = editingId === contact.id;
          return (
            <div
              key={contact.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              {isEditing ? (
                <div className="flex flex-1 flex-wrap gap-2">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={editForm.relation}
                    onChange={(e) => setEditForm({ ...editForm, relation: e.target.value })}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(contact.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{contact.name}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {contact.relation}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600">{contact.phone}</div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateContact(contact.id, { notify: !contact.notify })}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    contact.notify
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Bell className="h-3.5 w-3.5" />
                  <span>{contact.notify ? 'Notify On' : 'Muted'}</span>
                </button>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => startEdit(contact)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    aria-label="Edit contact"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onDeleteContact(contact.id)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete contact"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
