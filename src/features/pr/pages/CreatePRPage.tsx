import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../../components/common/Card";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Button from "../../../components/common/Button";
import { Plus, Trash2 } from "lucide-react";
import { prApi } from "../../../api/endpoints/pr";
import toast from 'react-hot-toast';

interface PRItem {
  description: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
}

const CreatePRPage: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    urgency: "NORMAL",
    expectedDeliveryDate: "",
    justification: "",
    projectName: "",
    budgetCode: "",
  });

  const [items, setItems] = useState<PRItem[]>([
    { description: "", quantity: 1, unit: "Unit", estimatedPrice: 0 },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleItemChange = (
    index: number,
    field: keyof PRItem,
    value: string | number,
  ) => {
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      [field]: value,
    };
    setItems(newItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      { description: "", quantity: 1, unit: "Unit", estimatedPrice: 0 },
    ]);
  };

  // Remove item row
  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
    }
  };

  // Calculate total amount
  const calculateTotal = () => {
    return items.reduce(
      (sum, item) => sum + item.quantity * item.estimatedPrice,
      0,
    );
  };

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const prData = {
        items: items.map((item) => ({
          description: item.description,
          quantity: parseInt(item.quantity.toString()),
          unit: item.unit,
          estimatedPrice: parseInt(item.estimatedPrice.toString()),
        })),
        urgency: formData.urgency,
        expectedDeliveryDate: formData.expectedDeliveryDate,
        justification: formData.justification,
      };

      const response = await prApi.create(prData);

      if (response.success) {
        toast.success(`PR ${response.data.prNumber} berhasil dibuat!`);
        navigate("/pr/list");
      }
    } catch (error: any) {
      toast.error("Error creating PR:", error);
      const errorMessage =
        error.response?.data?.message || "Gagal membuat PR. Silakan coba lagi.";
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };
  // Save as draft
  const handleSaveDraft = async () => {
    setIsSubmitting(true);

    const draftData = {
      ...formData,
      items: items,
      totalAmount: calculateTotal(),
      status: "draft",
    };

    try {
      console.log("Saving draft:", draftData);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Draft berhasil disimpan!");
      navigate("/pr/list");
    } catch (error) {
      console.error("Error saving draft:", error);
      alert("Gagal menyimpan draft.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Buat Purchase Requisition
        </h1>
        <p className="text-gray-600">Isi form di bawah untuk membuat PR baru</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          {/* Basic Information */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Informasi Dasar
            </h3>

            <div className="grid grid-cols-2 gap-6">
              <Input label="PR Number" value="PR/2026/02/0033" disabled />

              <Input
                label="Request Date"
                type="date"
                value={new Date().toISOString().split("T")[0]}
                disabled
              />

              <Select
                label="Urgency Level"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                options={[
                  { value: "NORMAL", label: "Normal" },
                  { value: "URGENT", label: "Urgent" },
                  { value: "CRITICAL", label: "Critical" },
                ]}
                required
              />

              <Input
                label="Expected Delivery Date"
                type="date"
                name="expectedDeliveryDate"
                value={formData.expectedDeliveryDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Items</h3>
              <Button
                type="button"
                variant="outline"
                size="small"
                onClick={addItem}
              >
                <Plus className="w-4 h-4" />
                Add Item
              </Button>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-2 border-gray-200 rounded-lg">
                <thead className="bg-gradient-to-r from-primary-800 to-primary-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-bold">
                      Item Description
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-bold w-24">
                      Quantity
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-bold w-32">
                      Unit
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-bold w-40">
                      Est. Price (Rp)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-bold w-40">
                      Subtotal
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-bold w-20">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "description",
                              e.target.value,
                            )
                          }
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "quantity",
                              parseInt(e.target.value) || 0,
                            )
                          }
                          min="1"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) =>
                            handleItemChange(index, "unit", e.target.value)
                          }
                          placeholder="Unit"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.estimatedPrice.toLocaleString("id-ID")}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\./g, "");
                            const numeric = parseInt(raw) || 0;
                            handleItemChange(index, "estimatedPrice", numeric);
                          }}
                          placeholder="0"
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                        {formatCurrency(item.quantity * item.estimatedPrice)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {/* Total Row */}
                  <tr className="bg-gray-50 font-bold">
                    <td
                      colSpan={4}
                      className="px-4 py-3 text-right text-gray-900"
                    >
                      TOTAL
                    </td>
                    <td className="px-4 py-3 text-primary-700 text-lg">
                      {formatCurrency(calculateTotal())}
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Justification */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Keterangan <span className="text-red-500">*</span>
            </label>
            <textarea
              name="justification"
              value={formData.justification}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
              rows={4}
            />
            <p className="mt-1 text-sm text-gray-500">
              Jelaskan secara detail kebutuhan dan alasan pembelian.
            </p>
          </div>

          {/* File Upload (Optional) */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Attachments (Opsional)
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.xlsx,.docx"
              className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 transition-colors cursor-pointer"
            />
            <p className="mt-1 text-sm text-gray-500">
              Upload dokumen pendukung (quotation, spesifikasi teknis, dll). Max
              5MB per file.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/pr/list")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>


            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isSubmitting}
            >
              Save as Draft
            </Button>

            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Simpan"}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};

export default CreatePRPage;
