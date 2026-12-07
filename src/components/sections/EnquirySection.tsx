"use client";

import React, { useEffect, useRef, useState } from "react";
import { Phone, Instagram, CheckCircle2, AlertCircle, Send } from "lucide-react";
import { siteContent } from "@/content/site";

interface EnquirySectionProps {
  selectedProduct: string;
  onProductChange: (value: string) => void;
  selectedIndustry: string;
  onIndustryChange: (value: string) => void;
}

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; code?: string };

export function EnquirySection({
  selectedProduct,
  onProductChange,
  selectedIndustry,
  onIndustryChange,
}: EnquirySectionProps) {
  const mountTimeRef = useRef<number>(0);

  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [quantity, setQuantity] = useState<string>(
    siteContent.enquiry.quantityOptions[0]
  );
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState(""); // Honeypot

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: "idle" });

  useEffect(() => {
    mountTimeRef.current = Date.now();
  }, []);

  const industry = selectedIndustry;
  const product = selectedProduct;

  const validateClient = () => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = "Please enter your name.";
    if (organisation.trim().length < 2)
      errors.organisation = "Please enter your organisation.";
    if (!industry) errors.industry = "Please choose an industry.";
    if (!product) errors.product = "Please choose a product.";
    if (!quantity) errors.quantity = "Please select an indicative quantity.";
    if (city.trim().length < 2) errors.city = "Please enter your city.";
    if (message.trim().length < 10)
      errors.message = "Please enter at least 10 characters about your requirement.";
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSubmitState({
        status: "error",
        message: "Please complete the highlighted fields before sending.",
      });
      return;
    }

    setSubmitState({ status: "submitting" });

    try {
      const res = await fetch(siteContent.brand.contact.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          organisation,
          industry,
          product,
          quantity,
          city,
          message,
          companyWebsite,
          elapsedMs: Date.now() - mountTimeRef.current,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitState({
          status: "error",
          code: data.code,
          message:
            data.message ||
            "Could not send enquiry right now. Please reach us directly by phone.",
        });
        return;
      }

      setSubmitState({
        status: "success",
        message:
          data.message ||
          "Thank you. Your packaging enquiry has been received by Green Minds India.",
      });
      setName("");
      setOrganisation("");
      setCity("");
      setMessage("");
      setFieldErrors({});
    } catch {
      setSubmitState({
        status: "error",
        message:
          "Network error while sending enquiry. Please call 72839 49621 or +91 70461 90435.",
      });
    }
  };

  return (
    <section
      id="enquiry"
      className="border-b border-[#c5a55a]/30 bg-[#f4f0e6] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Direct Contact Details (Phone + Instagram beside form) */}
          <div className="lg:col-span-5">
            <p className="label-small-caps text-[#2d6a4f]">
              {siteContent.enquiry.eyebrow}
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
              {siteContent.enquiry.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#3b5044]">
              {siteContent.enquiry.subtitle}
            </p>

            <div className="mt-8 space-y-4 rounded-2xl border border-[#c5a55a]/45 bg-[#faf8f2] p-6">
              <div>
                <p className="label-small-caps text-[#566b5f]">Phone</p>
                <div className="mt-2 space-y-2">
                  {siteContent.brand.contact.phones.map((phone) => (
                    <a
                      key={phone.display}
                      href={phone.href}
                      className="flex items-center gap-2.5 text-base font-semibold text-[#132a1e] hover:text-[#2d6a4f]"
                    >
                      <Phone className="h-4 w-4 text-[#2d6a4f]" aria-hidden="true" />
                      <span>{phone.display}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#c5a55a]/30 pt-4">
                <p className="label-small-caps text-[#566b5f]">Instagram</p>
                <a
                  href={siteContent.brand.contact.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2.5 text-base font-semibold text-[#132a1e] hover:text-[#2d6a4f]"
                >
                  <Instagram className="h-4 w-4 text-[#2d6a4f]" aria-hidden="true" />
                  <span>{siteContent.brand.contact.instagram.handle}</span>
                </a>
              </div>

              <div className="border-t border-[#c5a55a]/30 pt-4 text-xs text-[#566b5f]">
                Backend connection point:{" "}
                <code className="rounded bg-[#e8eee3] px-1.5 py-0.5 text-[#132a1e]">
                  POST {siteContent.brand.contact.enquiryEndpoint}
                </code>{" "}
                (set <code className="text-[#132a1e]">ENQUIRY_WEBHOOK_URL</code> in
                environment configuration).
              </div>
            </div>
          </div>

          {/* Right: Validated Enquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-[#c5a55a]/45 bg-[#faf8f2] p-6 shadow-xs sm:p-8"
            >
              {/* Honeypot field for spam protection */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="enquiry-company-website">Website</label>
                <input
                  id="enquiry-company-website"
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                  >
                    Name *
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs font-medium text-[#8a2c2c]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enquiry-organisation"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                  >
                    Organisation *
                  </label>
                  <input
                    id="enquiry-organisation"
                    name="organisation"
                    type="text"
                    required
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.organisation)}
                    className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                  />
                  {fieldErrors.organisation && (
                    <p className="mt-1 text-xs font-medium text-[#8a2c2c]">
                      {fieldErrors.organisation}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enquiry-industry"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                  >
                    Industry *
                  </label>
                  <select
                    id="enquiry-industry"
                    name="industry"
                    value={industry}
                    onChange={(e) => onIndustryChange(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                  >
                    {siteContent.industries.items.map((ind) => (
                      <option key={ind.id} value={ind.name}>
                        {ind.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-product"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                  >
                    Product *
                  </label>
                  <select
                    id="enquiry-product"
                    name="product"
                    value={product}
                    onChange={(e) => onProductChange(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                  >
                    {siteContent.products.map((prod) => (
                      <option key={prod.id} value={prod.name}>
                        {prod.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-quantity"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                  >
                    Quantity *
                  </label>
                  <select
                    id="enquiry-quantity"
                    name="quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                  >
                    {siteContent.enquiry.quantityOptions.map((qty) => (
                      <option key={qty} value={qty}>
                        {qty}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-city"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                  >
                    City *
                  </label>
                  <input
                    id="enquiry-city"
                    name="city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.city)}
                    className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs font-medium text-[#8a2c2c]">
                      {fieldErrors.city}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="enquiry-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#132a1e]"
                >
                  Message *
                </label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.message)}
                  placeholder="Share packaging format, delivery timeline, or sample requirements..."
                  className="mt-1.5 w-full rounded-xl border border-[#132a1e]/20 bg-[#faf8f2] px-3.5 py-2.5 text-sm text-[#132a1e]"
                />
                {fieldErrors.message && (
                  <p className="mt-1 text-xs font-medium text-[#8a2c2c]">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {/* Status Feedback Banner */}
              {submitState.status === "success" && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#2d6a4f] bg-[#e8eee3] p-4 text-sm text-[#132a1e]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2d6a4f]" />
                  <span>{submitState.message}</span>
                </div>
              )}

              {submitState.status === "error" && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#8a2c2c]/40 bg-[#fdf3f3] p-4 text-sm text-[#6b1d1d]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8a2c2c]" />
                  <span>{submitState.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitState.status === "submitting"}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#132a1e] px-6 py-3 text-xs font-semibold tracking-wider text-[#faf8f2] uppercase transition hover:bg-[#2d6a4f] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {submitState.status === "submitting"
                    ? "Sending Enquiry..."
                    : "Send Packaging Enquiry"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
