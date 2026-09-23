


import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  CloseCircleFilled,
  CloseOutlined,
  DownOutlined,
  FileTextOutlined,
  LoadingOutlined,
  MoneyCollectOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
  QrcodeOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  ThunderboltFilled,
  UpOutlined,
} from "@ant-design/icons";
import { Modal, message } from "antd";
import axios from "axios";
import dayjs from "dayjs";
import React, { useCallback, useEffect, useMemo, useState } from "react";
// npm i qrcode.react
import { QRCodeSVG } from "qrcode.react";
import "./QuickPayModal.css";

/* -------------------------------------------------------------------------- */
/*  API ADAPTER — the only place that talks to the backend.                   */
/*  Endpoints / field names below are best guesses: match them to your API.   */
/* -------------------------------------------------------------------------- */
const PAYMENT_API = {
  services: "/apiV1/doctor-charge/",
   offlinePayment: "/apiV1/offline-payment/",
};

const toList = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);

      if (Array.isArray(parsed)) {
        return parsed;
      }

      if (parsed && typeof parsed === "object") {
        return [parsed];
      }
    } catch (error) {
      console.warn("Could not parse service data:", data);
    }
  }

  if (data && Array.isArray(data.results)) {
    return data.results;
  }

  if (data && typeof data === "object") {
    return [data];
  }

  return [];
};


const num = (v) => {
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
};

const money = (n) => `₹${Number(num(n).toFixed(2))}`;

const formatRef = (raw) => {
  const s = String(raw);
  if (/^\d+$/.test(s)) return `#TXN-${s.padStart(4, "0")}`;
  return s.startsWith("#") ? s : `#${s}`;
};

const normalizeService = (s, i) => ({
  key: `svc-${s.id ?? i}`,
  id: s.id,
  name: s.name || s.service_name || s.title || "Service",
  price: num(s.price ?? s.amount ?? s.rate ?? s.fee),
});

const normalizeTxn = (t, i, serviceCatalog = [], fallbackPatientName = "") => {
  const serviceNames = String(t.service_name || "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  // First match services that exist in the doctor's configured services
  const mappedServices = serviceNames.map((name, serviceIndex) => {
    const matchedService = serviceCatalog.find(
      (service) =>
        String(service.name || "").trim().toLowerCase() ===
        name.toLowerCase()
    );

    return {
      key: `txn-${t.id ?? i}-service-${serviceIndex}`,
      name,
      amount: matchedService ? num(matchedService.price) : null,
      isCustom: !matchedService,
    };
  });

  // Total amount of services whose price we know
  const knownServiceTotal = mappedServices
    .filter((service) => service.amount !== null)
    .reduce((sum, service) => sum + service.amount, 0);

  // Services whose price isn't present in doctor-charge API
  const unknownServices = mappedServices.filter(
    (service) => service.amount === null
  );

  const transactionAmount = num(
    t.amount ??
      t.total_amount ??
      t.paid_amount
  );

  /*
   * If there is exactly ONE custom/unknown service,
   * its amount can be calculated from the remaining
   * transaction amount.
   *
   * Example:
   * Transaction total = ₹24
   * suhlllllll       = ₹12
   * injection        = ₹12
   */
  if (unknownServices.length === 1) {
    const remainingAmount =
      transactionAmount - knownServiceTotal;

    unknownServices[0].amount = Math.max(
      0,
      Number(remainingAmount.toFixed(2))
    );
  }

  // Any remaining unknown services cannot be split accurately
  const services = mappedServices.map((service) => ({
    key: service.key,
    name: service.name,
    amount: service.amount === null ? 0 : service.amount,
  }));

  // Extract patient name if present on transaction object or fallback
  const resolvedPatientName =
    t.patient_name ||
    t.patientName ||
    t.patient_full_name ||
    (t.patient && typeof t.patient === "object"
      ? t.patient.name || `${t.patient.first_name || ""} ${t.patient.last_name || ""}`.trim()
      : null) ||
    (t.patient_details && typeof t.patient_details === "object"
      ? t.patient_details.name || `${t.patient_details.first_name || ""} ${t.patient_details.last_name || ""}`.trim()
      : null) ||
    fallbackPatientName ||
    "";

  return {
    key: `txn-${t.id ?? i}`,

    patientName: resolvedPatientName,

    ref: formatRef(
      t.transaction_id ??
        t.txn_id ??
        t.reference_id ??
        t.order_id ??
        t.id ??
        i
    ),

    date:
      t.created_at ??
      t.date ??
      t.payment_date ??
      t.transaction_date,

    mode: String(
      t.payment_method ??
        t.payment_mode ??
        t.mode ??
        ""
    )
      .toLowerCase()
      .includes("cash")
      ? "cash"
      : "scanner",

    amount: transactionAmount,

    services,
  };
};

const MODE_LABEL = {
  cash: "Credit by Cash",
  scanner: "Credited by Scanner (UPI)",
};

const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* -------------------------------------------------------------------------- */
/*  SMALL PIECES                                                              */
/* -------------------------------------------------------------------------- */

const STEPS = ["Services", "Payment", "Complete"];

const Stepper = ({ step }) => (
  <div className="qp-stepper">
    {STEPS.map((label, i) => {
      const n = i + 1;
      const done = step === 3 || n < step;
      const state = done ? "done" : n === step ? "active" : "pending";
      return (
        <React.Fragment key={label}>
          <div className={`qp-step is-${state}`}>
            <span className="qp-step-dot">{done ? <CheckOutlined /> : n}</span>
            {label}
          </div>
          {i < STEPS.length - 1 && <div className={`qp-step-line ${done ? "is-done" : ""}`} />}
        </React.Fragment>
      );
    })}
  </div>
);

const SelectMark = ({ on }) => (on ? <CheckCircleOutlined className="qp-check" /> : <span className="qp-radio" />);

/* -------------------------------------------------------------------------- */
/*  MODAL                                                                     */
/* -------------------------------------------------------------------------- */

const QuickPayModal = ({
  open,
  onClose,
  appointment,
  successCallBack,
  skip,
  skipCallback,
  patientName,
  upiId,
  clinicName,
}) => {
 const patientId = appointment?.patient;
const tokenNo = appointment?.equeue_no;

const patientUHID = appointment?.patient__uhid; 


console.log("TOKEN FIELDS:", {
  equeue_no: appointment?.equeue_no,
  queue_position: appointment?.queue_position,
  appointment_number: appointment?.appointment_number,
});

  const [tab, setTab] = useState("quick");
  const [step, setStep] = useState(1);

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [selected, setSelected] = useState({});
  const [customServices, setCustomServices] = useState([]);
  const [query, setQuery] = useState("");

  const [mode, setMode] = useState("scanner");
  const [cashReceived, setCashReceived] = useState("");
  const [paying, setPaying] = useState(false);
  const [result, setResult] = useState(null);

  const [txns, setTxns] = useState([]);
  const [txnLoading, setTxnLoading] = useState(false);
  const [expanded, setExpanded] = useState({});

  /* ------------------------------ data loading ------------------------------ */

  useEffect(() => {
  let cancelled = false;

  const fetchDoctorCharges = async () => {
    if (!appointment?.doctor) {
      setServices([]);
      setServicesLoading(false);
      return;
    }

    setServicesLoading(true);

    try {
      const res = await axios.get("/apiV1/doctor-charge/", {
        params: {
          doctor: appointment.doctor,
        },
      });

      if (cancelled) return;

      console.log("Doctor Charge API Response:", res.data);

      const charges = Array.isArray(res.data?.charges)
        ? res.data.charges
        : [];

      const normalizedServices = charges.map((service, index) => ({
        key: `svc-${service.id ?? index}`,
        id: service.id ?? service.service ?? service.service_id,
        name:
          service.name ??
          service.service_name ??
          service.title ??
          service.service ??
          "Service",
        price: num(
          service.charge ??
            service.price ??
            service.amount ??
            service.rate ??
            service.fee
        ),
      }));

      setServices(normalizedServices);
    } catch (err) {
      if (!cancelled) {
        console.error(
          "Error fetching doctor charges:",
          err?.response?.data || err
        );

        message.error(
          err?.response?.data?.message ??
            "Could not load doctor charges"
        );
      }
    } finally {
      if (!cancelled) {
        setServicesLoading(false);
      }
    }
  };

  fetchDoctorCharges();

  return () => {
    cancelled = true;
  };
}, [appointment?.doctor]);

 const loadTransactions = useCallback(async () => {
  if (!patientId) return;

  setTxnLoading(true);

  try {
    const response = await axios.get(
      "/apiV1/dashboard/",
      {
        params: {
          patient: patientId,
          payment_page: 1,
          payment_page_size: 50,
        },
      }
    );

    console.log(
      "Transaction dashboard response:",
      response.data
    );

    const paymentOverview =
      response?.data?.payment_over_view || [];


      console.log(
  "COMPLETE TRANSACTION:",
  JSON.stringify(paymentOverview?.[0], null, 2)
);

console.log(
  "TRANSACTION FIELDS:",
  Object.keys(paymentOverview?.[0] || {})
);


   const list = paymentOverview
  .map((transaction, index) =>
    normalizeTxn(transaction, index, services, patientName)
  )
      .sort(
        (a, b) =>
          dayjs(b.date).valueOf() -
          dayjs(a.date).valueOf()
      );

    setTxns(list);

  } catch (err) {
    console.error(
      "Transaction loading error:",
      err?.response?.data || err
    );

    setTxns([]);

    message.error(
      err?.response?.data?.message ||
      "Could not load transactions"
    );

  } finally {
    setTxnLoading(false);
  }
}, [patientId, services, patientName]);

  useEffect(() => {
    if (tab === "transactions") loadTransactions();
  }, [tab, loadTransactions]);

  /* ------------------------------ derived state ----------------------------- */

  const q = query.trim().toLowerCase();

  const visibleServices = q ? services.filter((s) => s.name.toLowerCase().includes(q) || selected[s.key]) : services;

  const exactExists =
    !!q && [...services, ...customServices].some((s) => s.name.trim().toLowerCase() === q);

  const selectedItems = useMemo(
    () => [
      ...services
        .filter((s) => selected[s.key])
        .map((s) => ({ key: s.key, id: s.id, name: s.name, amount: s.price, custom: false })),
      ...customServices.map((c) => ({ key: c.key, name: c.name, amount: num(c.amount), custom: true })),
    ],
    [services, selected, customServices]
  );

  const total = useMemo(() => selectedItems.reduce((sum, i) => sum + i.amount, 0), [selectedItems]);
  const hasBlankCustom = selectedItems.some((i) => i.custom && i.amount <= 0);
  const canContinue = selectedItems.length > 0 && !hasBlankCustom && total > 0;

  const collected = num(cashReceived);
  const cashOk = collected >= total;

  useEffect(() => {
    if (step === 2) setCashReceived(String(Number(total.toFixed(2))));
  }, [step, total]);

  const qrValue = useMemo(() => {
  if (!total || total <= 0) {
    return "";
  }

  return `PAYMENT|PATIENT:${patientName || "Patient"}|AMOUNT:${Number(
    total.toFixed(2)
  )}|CURRENCY:INR`;
}, [patientName, total]);

  /* -------------------------------- handlers -------------------------------- */

  const toggleService = (key) => setSelected((prev) => ({ ...prev, [key]: !prev[key] }));

  const addCustom = () => {
    const name = query.trim();
    if (!name || exactExists) return;
    setCustomServices((prev) => [...prev, { key: `custom-${Date.now()}`, name, amount: "" }]);
    setQuery("");
  };

  const removeCustom = (key) => setCustomServices((prev) => prev.filter((c) => c.key !== key));

  const setCustomAmount = (key, value) =>
    setCustomServices((prev) => prev.map((c) => (c.key === key ? { ...c, amount: value } : c)));

 const handlePay = async () => {
  if (paying) return;

  if (!selectedItems.length || total <= 0) {
    message.error("Please select at least one service.");
    return;
  }

  if (mode === "cash" && !cashOk) {
    message.error("Collected amount cannot be less than the total.");
    return;
  }

  setPaying(true);

  try {
    /*
     * Convert selected services to the structure
     * expected by the old working payment API.
     */
    const selectedServiceList = selectedItems.map((item) => ({
      id: item.id ?? Date.now(),
      service: item.name,
      charge: Number(item.amount || 0),
      discount: 0,
      gst: 0,
    }));

    const formData = {
      services_opted: JSON.stringify(selectedServiceList),
      current_service_opted: JSON.stringify(selectedServiceList),
      amount: Number(total.toFixed(2)),
      patient: appointment?.patient,
      doctor: appointment?.doctor,
      appointment: appointment?.id,

      is_paid: true,

      /*
       * Old API expects:
       * cash
       * online
       */
      payment_method: mode === "cash" ? "cash" : "online",

      /*
       * Old API expects payment_instrument.
       */
      payment_instrument: mode === "cash" ? "cash" : "upi",
    };

    console.log("Payment payload:", formData);

    const response = await axios.post(
      "/apiV1/offline-payment/",
      formData
    );

    console.log("Payment response:", response.data);

    const data = response?.data || {};

    const rawRef =
      data.transaction_id ??
      data.txn_id ??
      data.reference ??
      data.id;

    setResult({
      ref:
        rawRef === undefined
          ? "—"
          : formatRef(rawRef),

      mode,

      amount: Number(total.toFixed(2)),

      date: dayjs().format("DD/MM/YYYY hh:mm A"),

      items: selectedItems,
    });

   setStep(3);

message.success(
  mode === "cash"
    ? "Cash payment recorded successfully!"
    : "Payment recorded successfully!"
);

  } catch (err) {
    console.error(
      "Payment error:",
      err?.response?.data || err
    );

    message.error(
      err?.response?.data?.message ||
      "Payment could not be recorded."
    );
  } finally {
    setPaying(false);
  }
};
  const handleSkip = () => {
    if (typeof skipCallback === "function") skipCallback();
    onClose();
  };

  const printReceipt = () => {
    if (!result) return;
    const w = window.open("", "_blank", "width=420,height=640");
    if (!w) {
      message.error("Please allow pop-ups to view the receipt");
      return;
    }
    const rows = result.items
      .map(
        (i) =>
          `<tr><td>${escapeHtml(i.name)}</td><td style="text-align:right">${escapeHtml(money(i.amount))}</td></tr>`
      )
      .join("");
    w.document.write(`<!doctype html><html><head><title>Receipt ${escapeHtml(result.ref)}</title>
      <style>
        body{font-family:Roboto,Arial,sans-serif;padding:24px;color:#0F172A;font-size:13px}
        h2{margin:0 0 4px;font-size:18px} .muted{color:#64748B;font-size:12px}
        table{width:100%;border-collapse:collapse;margin:16px 0} td{padding:6px 0;border-bottom:1px solid #E2E8F0}
        .total{display:flex;justify-content:space-between;font-weight:700;font-size:15px;margin-top:8px}
      </style></head><body>
      <h2>${escapeHtml(clinicName || "Payment Receipt")}</h2>
      <div class="muted">Receipt ${escapeHtml(result.ref)} · ${escapeHtml(result.date)}</div>
      <p><b>${escapeHtml(patientName || "")}</b><br/><span class="muted">${escapeHtml(MODE_LABEL[result.mode])}</span></p>
      <table>${rows}</table>
      <div class="total"><span>Total paid</span><span>${escapeHtml(money(result.amount))}</span></div>
      </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  /* --------------------------------- render --------------------------------- */

  const renderServicesStep = () => (
    <>
      <div className="qp-content">
        <div className="qp-label">Select or Search Services</div>
        <div className="qp-search">
          <SearchOutlined />
          <input
            value={query}
            placeholder="Search service or enter new service name.."
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
          />
          {query && (
            <button type="button" className="qp-clear" aria-label="Clear search" onClick={() => setQuery("")}>
              <CloseCircleFilled />
            </button>
          )}
        </div>

        {q && !exactExists && (
          <div className="qp-notfound">
            <PlusCircleOutlined className="qp-notfound-ic" />
            <div className="qp-notfound-body">
              <div className="qp-notfound-title">Service “{query.trim()}” not found</div>
              <div className="qp-notfound-sub">Add as custom service with blank amount?</div>
            </div>
            <button type="button" className="qp-add-btn" onClick={addCustom}>
              Add Service
            </button>
          </div>
        )}

        {servicesLoading && (
          <div className="qp-loading">
            <LoadingOutlined spin /> Loading services...
          </div>
        )}

        <div className="qp-grid">
          {visibleServices.map((s) => (
            <button
              type="button"
              key={s.key}
              className={`qp-svc ${selected[s.key] ? "is-on" : ""}`}
              onClick={() => toggleService(s.key)}
            >
              <span>
                <span className="qp-svc-name">{s.name}</span>
                <span className="qp-svc-price">{money(s.price)}</span>
              </span>
              <SelectMark on={!!selected[s.key]} />
            </button>
          ))}

          {customServices.map((c) => (
            <div key={c.key} className="qp-svc qp-svc--custom is-on">
              <div className="qp-svc-top">
                <span className="qp-svc-name">{c.name}</span>
                <button type="button" className="qp-mark-btn" aria-label="Remove custom service" onClick={() => removeCustom(c.key)}>
                  <CheckCircleOutlined className="qp-check" />
                </button>
              </div>
              <div className="qp-custom-row">
                <span className="qp-tag-custom">Custom</span>
                <label className="qp-amount">
                  <span>₹</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={c.amount}
                    onChange={(e) => setCustomAmount(c.key, e.target.value)}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        {!servicesLoading && !q && visibleServices.length === 0 && customServices.length === 0 && (
          <div className="qp-empty">No services yet. Type a name above and add it as a custom service.</div>
        )}
      </div>

      <div className="qp-footer">
        <div className="qp-summary">
          <span className="qp-cart">
            <ShoppingCartOutlined />
          </span>
          <span className="qp-summary-label">Services Opted:</span>
          <span className="qp-count">{selectedItems.length}</span>
          <span className="qp-summary-total">{money(total)}</span>
        </div>
        {hasBlankCustom && <div className="qp-hint">Enter an amount for every custom service.</div>}
        <button type="button" className="qp-primary" disabled={!canContinue} onClick={() => setStep(2)}>
          Choose Payment Option{total > 0 ? ` (${money(total)})` : ""}
        </button>
        {skip && (
          <button type="button" className="qp-skip" onClick={handleSkip}>
            Skip payment for now
          </button>
        )}
      </div>
    </>
  );

  const renderPaymentStep = () => (
    <>
      <div className="qp-content">
        <div className="qp-pay-top">
          <button type="button" className="qp-back" onClick={() => setStep(1)}>
            <ArrowLeftOutlined /> Back to Services
          </button>
          <span className="qp-pay-title">Select Payment Option</span>
        </div>

        <div className="qp-pay-opts">
          <button
            type="button"
            className={`qp-pay-opt ${mode === "scanner" ? "is-on" : ""}`}
            onClick={() => setMode("scanner")}
          >
            <span className="qp-pay-ic qp-pay-ic--scanner">
              <QrcodeOutlined />
            </span>
            <span className="qp-pay-text">
              <div className="qp-pay-name">Credit by Scanner</div>
              <div className="qp-pay-desc">UPI / Retail POS QR</div>
            </span>
            <SelectMark on={mode === "scanner"} />
          </button>
          <button
            type="button"
            className={`qp-pay-opt ${mode === "cash" ? "is-on" : ""}`}
            onClick={() => setMode("cash")}
          >
            <span className="qp-pay-ic qp-pay-ic--cash">
              <MoneyCollectOutlined />
            </span>
            <span className="qp-pay-text">
              <div className="qp-pay-name">Credit by Cash</div>
              <div className="qp-pay-desc">Manual desk cash collect</div>
            </span>
            <SelectMark on={mode === "cash"} />
          </button>
        </div>

        <div className="qp-pay-box">
          {mode === "cash" ? (
            <>
              <div className="qp-total-row">
                <span>Required Service Total:</span>
                <span>{money(total)}</span>
              </div>
              <div className="qp-cash-label">Enter cash received / Collected Amount:</div>
              <label className="qp-amount qp-amount--wide">
                <span>₹</span>
                <input
                  type="number"
                  min="0"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                />
              </label>
              {!cashOk && <div className="qp-hint" style={{ marginTop: 8 }}>Collected amount is less than the total.</div>}
            </>
          ) : qrValue ? (
            <div className="qp-qr-wrap">
              <div className="qp-qr-card">
                <div className="qp-qr-frame">
                  <QRCodeSVG value={qrValue} size={150} level="M" />
                </div>
                <span className="qp-amount-pill">Amount: {money(total)}</span>
              </div>
              <div className="qp-qr-note">Scan with any UPI app. Confirm below once the payment shows as received.</div>
            </div>
          ) : (
            <div className="qp-notfound" style={{ marginTop: 0 }}>
              <PlusCircleOutlined className="qp-notfound-ic" />
              <div className="qp-notfound-body">
                <div className="qp-notfound-title">UPI ID not set for this clinic</div>
                <div className="qp-notfound-sub">
                  The QR can't be generated. Use your POS QR and confirm below once the payment is received.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="qp-footer">
        <button
          type="button"
          className="qp-primary"
          disabled={paying || (mode === "cash" && !cashOk)}
          onClick={handlePay}
        >
          {paying && <LoadingOutlined spin />}
          {mode === "cash" ? "Confirm cash payment" : "Confirm scanner payment"}
        </button>
      </div>
    </>
  );

  const renderCompleteStep = () => (
    <>
      <div className="qp-content">
        <div className="qp-done">
          <div className="qp-done-ic">
            <CheckCircleOutlined />
          </div>
          <div className="qp-done-title">Payment Complete !</div>
          <div className="qp-done-sub">Transaction verified, recorded and added to log.</div>

          <div className="qp-done-box">
            <div className="qp-done-line">
              <span>Transaction Ref ID:</span>
              <b>{result?.ref}</b>
            </div>
            <div className="qp-done-line">
              <span>Payment Mode:</span>
              <b>{result ? MODE_LABEL[result.mode] : ""}</b>
            </div>
            <div className="qp-done-line">
              <span>Total Amount Paid:</span>
              <b className="is-amount">{money(result?.amount)}</b>
            </div>
          </div>
        </div>
      </div>

      <div className="qp-footer">
        <div className="qp-row-btns">
          <button type="button" className="qp-ghost" onClick={printReceipt}>
            <PrinterOutlined /> View Receipt
          </button>
        <button
  type="button"
  className="qp-primary"
  onClick={() => {
    onClose();

    if (typeof successCallBack === "function") {
      successCallBack();
    }
  }}
>
  Done
</button>
        </div>
      </div>
    </>
  );

  const renderTransactions = () => (
    <div className="qp-content">
      <div className="qp-txn-title">Transaction History</div>
      {txnLoading ? (
        <div className="qp-loading">
          <LoadingOutlined spin /> Loading transactions...
        </div>
      ) : txns.length === 0 ? (
        <div className="qp-empty">No transactions yet.</div>
      ) : (
        <div className="qp-txn-list">
          {txns.map((t) => (
            <div key={t.key} className="qp-txn">
              <div className="qp-txn-top">
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontWeight: 600, fontSize: "14px", color: "#0F172A" }}>
                    {t.patientName || patientName || "Patient"}
                  </span>
                  <span style={{ fontSize: "12px", color: "#64748B" }}>{t.ref}</span>
                </div>
                <span style={{ fontWeight: 700, fontSize: "15px", color: "#0F172A" }}>{money(t.amount)}</span>
              </div>
              <div className="qp-txn-meta">
                {t.date ? dayjs(t.date).format("DD/MM/YYYY") : "—"} • {MODE_LABEL[t.mode]}
              </div>
              <button
                type="button"
                className="qp-txn-toggle"
                onClick={() => setExpanded((prev) => ({ ...prev, [t.key]: !prev[t.key] }))}
              >
                {expanded[t.key] ? <UpOutlined /> : <DownOutlined />} View Services Details
              </button>
              {expanded[t.key] && (
                <div className="qp-txn-items">
                  {t.services.length === 0 ? (
                    <div className="qp-txn-item">No service details available</div>
                  ) : (
                    t.services.map((s, i) => (
                      <div key={i} className="qp-txn-item">
                        <span>{s.name}</span>
                        <span>{money(s.amount)}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Modal
      open={open}
      onCancel={() => !paying && onClose()}
      footer={null}
      closable={false}
      centered
      width={470}
      destroyOnHidden
      className="qp-modal"
    >
    
      <div className="qp-shell">
        <div className="qp-head">
          <span className="qp-token">#{tokenNo ?? "–"}</span>
          <div className="qp-head-text">
            <div className="qp-name">
              <span>{patientName || "Patient"}</span>
              {tokenNo !== undefined && tokenNo !== null && <span className="qp-active">ACTIVE TOKEN</span>}
            </div>
           <div className="qp-sub">
    OPD Consultation • UHID : #{patientUHID || "—"}
</div>
          </div>
          <button type="button" className="qp-close" aria-label="Close" onClick={onClose} disabled={paying}>
            <CloseOutlined />
          </button>
        </div>

        <div className="qp-tabs">
          <button type="button" className={`qp-tab ${tab === "quick" ? "is-active" : ""}`} onClick={() => setTab("quick")}>
            <ThunderboltFilled /> Quick pay
          </button>
          <button
            type="button"
            className={`qp-tab ${tab === "transactions" ? "is-active" : ""}`}
            onClick={() => setTab("transactions")}
          >
            <FileTextOutlined /> Transactions
          </button>
        </div>

        {tab === "quick" ? (
          <>
            <Stepper step={step} />
            {step === 1 && renderServicesStep()}
            {step === 2 && renderPaymentStep()}
            {step === 3 && renderCompleteStep()}
          </>
        ) : (
          renderTransactions()
        )}
      </div>
    </Modal>
  );
};

export default QuickPayModal;