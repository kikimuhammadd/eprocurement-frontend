// src/features/users/components/UserFormModal.tsx
import React, { useState, useEffect } from "react";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Button from "../../../components/common/Button";
import type { User, UserRole } from "../../../api/endpoints/user";

export type UserFormAction = "create" | "edit";

interface UserFormModalProps {
  action: UserFormAction;
  initialData?: User | null; // diisi saat action === "edit"
  onSave: (formData: {
    name: string;
    email: string;
    password?: string;
    role: UserRole;
  }) => Promise<{ success: boolean; message?: string }>;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

const ROLE_OPTIONS = [
  { value: "requester", label: "Requester" },
  { value: "manager", label: "Manager" },
  { value: "admin", label: "Admin" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const UserFormModal: React.FC<UserFormModalProps> = ({
  action,
  initialData,
  onSave,
  onClose,
}) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "REQUESTER" as UserRole,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Isi form sesuai action (mengikuti diagram: "Menampilkan form sesuai action")
  useEffect(() => {
    if (action === "edit" && initialData) {
      setForm({
        name: initialData.name,
        email: initialData.email,
        password: "",
        role: initialData.role,
      });
    }
  }, [action, initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Hapus error field ini begitu user mulai mengetik ulang
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // "Memeriksa kelengkapan form" — sesuai activity diagram
  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Nama wajib diisi";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email wajib diisi";
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      newErrors.email = "Format email tidak valid";
    }

    // Password wajib saat create, opsional saat edit (kosong = tidak diubah)
    if (action === "create") {
      if (!form.password) {
        newErrors.password = "Password wajib diisi";
      } else if (form.password.length < 6) {
        newErrors.password = "Password minimal 6 karakter";
      }
    } else if (form.password && form.password.length < 6) {
      newErrors.password = "Password minimal 6 karakter";
    }

    if (!form.role) {
      newErrors.role = "Role wajib dipilih";
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();

    // Belum lengkap -> kembali ke form (tetap terbuka, tampilkan error)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Lengkap -> simpan ke database
    setSaving(true);
    try {
      const payload: {
        name: string;
        email: string;
        password?: string;
        role: UserRole;
      } = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      };

      // Hanya kirim password jika diisi (wajib untuk create, opsional untuk edit)
      if (form.password) {
        payload.password = form.password;
      }

      const result = await onSave(payload);

      if (result.success) {
        onClose();
      } else {
        setSubmitError(result.message || "Gagal menyimpan data user");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          {action === "create" ? "Tambah User Baru" : "Edit Data User"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Masukkan nama lengkap"
            error={errors.name}
            required
            disabled={saving}
          />

          <Input
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@perusahaan.com"
            error={errors.email}
            required
            disabled={saving}
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder={
              action === "edit"
                ? "Kosongkan jika tidak ingin mengubah"
                : "Minimal 6 karakter"
            }
            error={errors.password}
            required={action === "create"}
            disabled={saving}
          />

          <Select
            label="Role"
            name="role"
            value={form.role}
            onChange={handleChange}
            options={ROLE_OPTIONS}
            error={errors.role}
            required
            disabled={saving}
          />

          {submitError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {submitError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;