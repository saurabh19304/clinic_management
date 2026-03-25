import { Button, InputNumber } from "antd";
import React from "react";

const formatCurrencyInr = (value) => {
  const amount = Number(value) || 0;
  const hasDecimals = !Number.isInteger(amount);
  return `₹ ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount)}`;
};

const AddOns = ({
  selectedPlan,
  onAddOn,
  extraDoctors,
  setExtraDoctors,
  extraReceptionists,
  setExtraReceptionists,
}) => {
  return (
    <React.Fragment>
      <div className="mt-4 row">
        <div className="col-md-6">
          <div className=" ">
            <div className="th-plan-card">
              <div className="d-flex justify-content-between">
                <div className="th-16 th-primary th-fw-600">{selectedPlan?.plan_name}</div>
                <div className="th-16 th-fw-600 pr-2 text-end" style={{ minWidth: "110px" }}>
                  {formatCurrencyInr(selectedPlan?.charge)}
                </div>
              </div>
              <div className="th-fw-500 ">Logins included:</div>
              <ul className="th-bullet ">
                <li>2 Doctors</li>
                <li>1 Receptionist</li>
              </ul>
            </div>
            <div className="th-plan-card mt-3 bg-white">
              <div className="th-16 th-primary th-fw-600">Add-ons</div>
              <div className="mt-2">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="">
                    <div className="th-fw-600">Doctor</div>
                    <p className="m-0 th-12">₹ 999 / extra doctor</p>
                  </div>
                  <InputNumber
                    style={{ maxWidth: "100px" }}
                    value={extraDoctors}
                    min={0}
                    addonAfter={
                      <span
                        className="th-pointer"
                        onClick={() => {
                          setExtraDoctors((prev) => prev + 1);
                        }}
                        style={{ userSelect: "none" }}
                      >
                        +
                      </span>
                    }
                    addonBefore={
                      <span
                        style={{
                          cursor: extraDoctors == 0 ? "not-allowed" : "pointer",
                          userSelect: "none",
                        }}
                        onClick={() => {
                          if (extraDoctors != 0) {
                            setExtraDoctors((prev) => prev - 1);
                          }
                        }}
                      >
                        -
                      </span>
                    }
                    controls={false}
                    onChange={(e) => setExtraDoctors(e)}
                  />
                </div>
              </div>
              <div className="mt-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="">
                    <div className="th-fw-600">Receptionist</div>
                    <p className="m-0 th-12">₹ 300 / extra receptionist</p>
                  </div>
                  <InputNumber
                    value={extraReceptionists}
                    style={{ maxWidth: "100px" }}
                    min={0}
                    addonAfter={
                      <span
                        className="th-pointer"
                        style={{ userSelect: "none" }}
                        onClick={() => {
                          setExtraReceptionists((prev) => prev + 1);
                        }}
                      >
                        +
                      </span>
                    }
                    addonBefore={
                      <span
                        style={{
                          cursor: extraReceptionists == 0 ? "not-allowed" : "pointer",
                          userSelect: "none",
                        }}
                        onClick={() => {
                          if (extraReceptionists != 0) {
                            setExtraReceptionists((prev) => prev - 1);
                          }
                        }}
                      >
                        -
                      </span>
                    }
                    controls={false}
                    onChange={(e) => setExtraReceptionists(e)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="th-plan-card">
            <div className="th-16  th-fw-600">Summary</div>
            <hr className="m-0" />
              <div className="mt-3 d-flex justify-content-between align-items-center">
              <div className="">Base Plan</div>
              <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "110px" }}>
                {formatCurrencyInr(selectedPlan?.charge)}
              </div>
            </div>
            {extraDoctors > 0 && (
              <div className="mt-2 d-flex justify-content-between align-items-center">
                  <div className="">
                    <div className="">Doctors</div>
                  <div className="th-10">{extraDoctors} x ₹ 999</div>
                  </div>
                <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "110px" }}>
                  {formatCurrencyInr(999 * extraDoctors)}
                </div>
              </div>
            )}
            {extraReceptionists > 0 && (
              <div className="mt-2 d-flex justify-content-between align-items-center">
                  <div className="">
                    <div className="">Receptionists</div>
                  <div className="th-10">{extraReceptionists} x ₹ 300</div>
                  </div>
                <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "110px" }}>
                  {formatCurrencyInr(300 * extraReceptionists)}
                </div>
              </div>
            )}
            <hr className="mt-2 mb-0" />
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="th-fw-600">Total Amount</div>
              <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "110px" }}>
                {formatCurrencyInr(
                  selectedPlan?.charge + 999 * extraDoctors + 300 * extraReceptionists
                )}
              </div>
            </div>
            <div className="mt-3">
              <Button
                type="primary"
                className="w-100"
                onClick={() => {
                  let total =
                    selectedPlan?.charge +
                    300 * extraReceptionists +
                    999 * extraDoctors;
                  onAddOn(total);
                }}
              >
                Proceed
              </Button>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default AddOns;
