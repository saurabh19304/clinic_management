import { CloseOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  Input,
  Form,
  Button,
  Select,
  Tag,
  Radio,
  NumericInput,
  Divider,
  AutoComplete,
  Upload,
  message,
  DatePicker,
} from "antd";

import { UploadOutlined } from "@ant-design/icons";
import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import dayjs from "dayjs";
// import Webcam from "react-webcam";

function PrescriptionModel() {
  const { Option } = Select;
  const [symptomRowCount, setSymptomRowCount] = useState(0);
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [symptomOptions, setSymptomOptions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);

  const [summaryField, setSummaryField] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [summaryTagList, setSummaryTagList] = useState([]);

  const [observationField, setObservationField] = useState("");
  const [observations, setObservations] = useState([]);
  const [observationTagList, setObservationTagList] = useState([]);

  const [diagnosisField, setDiagnosisField] = useState("");
  const [diagnosis, setDiagnosis] = useState([]);
  const [diagnosisTagList, setDiagnosisTagList] = useState([]);

  const [rowCount, setRowCount] = useState(0);
  const [prescription, setPrescription] = useState([]);

  const [adviceField, setAdviceField] = useState("");
  const [advice, setAdvice] = useState([]);
  const [adviceTagList, setAdviceTagList] = useState([]);

  const [instructionField, setInstructionField] = useState("");
  const [instruction, setInstruction] = useState([]);
  const [instructionTagList, setInstructionTagList] = useState([]);

  const [value, setValue] = useState("");
  const [options, setOptions] = useState([]);

  const [prescriptionImgDocs, setPrescriptionImgDocs] = useState([]);

  const [selectedDate, setSelectedDate] = useState(dayjs());
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (value?.length > 2) {
        handleSearch(value);
      }
    }, 300);
    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when value changes
  }, [value]);

  const handleSearch = (searchText) => {
    axios
      .get(`apiV1/medicine-catlog/?search=${searchText}`)
      .then((res) => {
        console.log(res);
        const options = res?.data?.map((each) => {
          return {
            value: each?.product_name,
            data: each,
          };
        });
        setOptions(options);
      })
      .catch((err) => console.log(err));
  };
  const onSelect = (selectedValue, selectedDrug) => {
    console.log(selectedValue, "selectedValue", selectedDrug);
    setValue(selectedValue);
    setPrescription([
      ...prescription,
      {
        id: selectedDrug?.data?.id,
        drug_name: selectedValue,
        type: selectedDrug?.data?.drug_form,
        number_of_tablets: null,
        frequency: "",
        Intake: "",
        durationNumber: null,
        duration: "",
      },
    ]);
    setValue("");
    setOptions([]);
  };

  const handleRemovePrescrip = (index) => {
    const updatedRowStates = [...prescription];
    updatedRowStates.splice(index, 1);
    setPrescription(updatedRowStates);
    setRowCount(rowCount - 1);
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (symptomFieldValue?.length > 2) {
        handleSymptomSearch(symptomFieldValue);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [symptomFieldValue]);

  const handleSymptomSearch = (searchText) => {
    axios
      .get(`apiV1/symptomes-catlog/?search=${searchText}`)
      .then((res) => {
        console.log(res);
        const options = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setSymptomOptions(options);
      })
      .catch((err) => console.log(err));
  };

  const onSymptomSelect = (selectedValue, selectedDrug) => {
    console.log(selectedValue, "selectedValue", selectedDrug);
    setSymptomFieldValue(selectedValue);
    setSymptoms([...symptoms, selectedValue]);
    setSymptomFieldValue("");
    setSymptomOptions([]);
  };

  const handleRemoveSymptoms = (index) => {
    const updatedRowStates = [...symptoms];
    updatedRowStates.splice(index, 1);
    setSymptoms(updatedRowStates);
    setSymptomRowCount(symptomRowCount - 1);
  };

  const handlePropertyChange = (index, property, value) => {
    const updatedPrescription = [...prescription];
    updatedPrescription[index][property] = value;
    setPrescription(updatedPrescription);
  };

  const [nextFollowUp, setNextFollowUp] = useState(1);
  const [days, setDays] = useState(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const props = {
    name: "file",
    customRequest: ({ file, onSuccess, onError }) => {
      // You can customize the request here
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "prescription");

      axios
        .post("apiV1/upload-to-aws/", formData, {})
        .then((response) => {
          // Handle a successful uploa
          console.log(response?.data, "res");
          setPrescriptionImgDocs([...prescriptionImgDocs, response?.data]);
          message.success(`${file.name} file uploaded successfully`);
          onSuccess();
        })
        .catch((error) => {
          // Handle errors
          message.error(`${file.name} file upload failed.`);
          onError(error);
        });
    },
  };

  useEffect(() => {
    if (summaries?.length === 0) {
      const summaryTagList = JSON.parse(
        localStorage.getItem("summary-taglist")
      );
      const newSummaryTagList = [...new Set(summaryTagList)];

      setSummaryTagList(newSummaryTagList);
      localStorage.setItem(
        "summary-taglist",
        JSON.stringify(newSummaryTagList)
      );
    }

    if (observations?.length === 0) {
      const observationTagList = JSON.parse(
        localStorage.getItem("observation-taglist")
      );
      const newObservationTagList = [...new Set(observationTagList)];

      setObservationTagList(newObservationTagList);
      localStorage.setItem(
        "observation-taglist",
        JSON.stringify(newObservationTagList)
      );
    }
    if (diagnosis?.length === 0) {
      const diagnosisTagList = JSON.parse(
        localStorage.getItem("diagnosis-taglist")
      );
      const newDiagnosisTagList = [...new Set(diagnosisTagList)];

      setDiagnosisTagList(newDiagnosisTagList);
      localStorage.setItem(
        "diagnosis-taglist",
        JSON.stringify(newDiagnosisTagList)
      );
    }
    if (advice?.length === 0) {
      const adviceTagList = JSON.parse(localStorage.getItem("advice-taglist"));
      const newAdviceTagList = [...new Set(adviceTagList)];

      setAdviceTagList(newAdviceTagList);
      localStorage.setItem("advice-taglist", JSON.stringify(newAdviceTagList));
    }
    if (instruction?.length === 0) {
      const instructionTagList = JSON.parse(
        localStorage.getItem("instruction-taglist")
      );
      const newInstructionTafList = [...new Set(instructionTagList)];

      setInstructionTagList(newInstructionTafList);
      localStorage.setItem(
        "instruction-taglist",
        JSON.stringify(newInstructionTafList)
      );
    }
  }, []);

  console.log(prescription, "prescription");
  console.log(prescriptionImgDocs, "prescriptionImgDocs");

  return (
    <div className="th-container">
      {/* .....Clinical Notes...... */}
      <h4 className="py-2">Clinical Notes</h4>
      <div>
        <div className="d-flex flex-column">
          <div className="mb-2 border rounded p-2">
            <div className="d-flex mb-1 justify-content-between align-items-center">
              <h5 className="">Complaint/ Symptoms-</h5>
              <Upload
                {...props}
                onRemove={(file) => {
                  const newPrescriptionImgDocsList =
                    prescriptionImgDocs?.filter(
                      (each) => !each.includes(file?.name)
                    );
                  setPrescriptionImgDocs(newPrescriptionImgDocsList);
                }}
              >
                <Button icon={<UploadOutlined />} />
              </Upload>
            </div>
            <div>
              <div
                className={`
                ${symptoms?.length > 0 ? "border" : ""} p-2 mb-2 rounded`}
                style={{ flexWrap: "wrap" }}
              >
                {symptoms?.map((each, index) => (
                  <div className="d-flex align-items-center ">
                    <div className="mx-3" key={index}>
                      &#8226; {each}
                    </div>
                    {/* <h5
                      className="th-pointer"
                      style={{ color: "red" }}
                    >
                      X
                    </h5> */}
                    <CloseOutlined
                      onClick={() => handleRemoveSymptoms(index)}
                    />
                  </div>
                ))}
              </div>
              <AutoComplete
                className="w-100 my-2"
                value={symptomFieldValue}
                options={symptomOptions}
                style={{ width: 200 }}
                onSelect={onSymptomSelect}
                placeholder="Search Symptoms..."
                onChange={(newValue) => {
                  setSymptomFieldValue(newValue);
                }}
              />
            </div>
          </div>

          {/* Summary */}

          <div className="mb-2 border rounded p-2">
            <div className="d-flex mb-1 justify-content-between align-items-center ">
              <h5 className="">Summary</h5>
              <Upload
                {...props}
                onRemove={(file) => {
                  const newPrescriptionImgDocsList =
                    prescriptionImgDocs?.filter(
                      (each) => !each.includes(file?.name)
                    );
                  setPrescriptionImgDocs(newPrescriptionImgDocsList);
                }}
              >
                <Button icon={<UploadOutlined />} />
              </Upload>{" "}
            </div>
            <div>
              <div
                className={` ${
                  summaries?.length > 0 ? "border" : ""
                } p-2 mb-2 rounded`}
                style={{ flexWrap: "wrap" }}
              >
                {summaries?.map((each, index) => (
                  <div className="mx-3" key={index}>
                    &#8226; {each}
                  </div>
                ))}
              </div>
              <Input
                onChange={(e) => {
                  setSummaryField(e.target.value);
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && summaryField?.length > 0) {
                    e.preventDefault();
                    setSummaries([...summaries, summaryField.trim()]);
                    summaryTagList?.length > 0
                      ? localStorage.setItem(
                          "summary-taglist",
                          JSON.stringify([
                            ...summaries,
                            ...summaryTagList,
                            summaryField.trim(),
                          ])
                        )
                      : localStorage.setItem(
                          "summary-taglist",
                          JSON.stringify([...summaries, summaryField.trim()])
                        );
                    setSummaryField("");
                  }
                }}
                value={summaryField}
                placeholder="Write Summary here..."
              />

              {summaryTagList?.map((each) => (
                <Tag
                  color="blue"
                  onClick={() => {
                    setSummaryField(each);
                  }}
                >
                  {each}
                </Tag>
              ))}
            </div>
          </div>

          {/* Observation */}

          <div className="mb-2 border rounded p-2">
            <div className="d-flex mb-1 justify-content-between align-items-center ">
              <h5 className="">Observation</h5>
              <Upload
                {...props}
                onRemove={(file) => {
                  const newPrescriptionImgDocsList =
                    prescriptionImgDocs?.filter(
                      (each) => !each.includes(file?.name)
                    );
                  setPrescriptionImgDocs(newPrescriptionImgDocsList);
                }}
              >
                <Button icon={<UploadOutlined />} />
              </Upload>{" "}
            </div>
            <div>
              <div
                className={` ${
                  observations?.length > 0 ? "border" : ""
                } p-2 mb-2 rounded`}
                style={{ flexWrap: "wrap" }}
              >
                {observations?.map((each, index) => (
                  <div className="mx-3" key={index}>
                    &#8226; {each}
                  </div>
                ))}
              </div>

              <Input
                onChange={(e) => {
                  setObservationField(e.target.value);
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && observationField?.length > 0) {
                    e.preventDefault();
                    setObservations([...observations, observationField.trim()]);

                    observationTagList?.length > 0
                      ? localStorage.setItem(
                          "observation-taglist",
                          JSON.stringify([
                            ...observations,
                            ...observationTagList,
                            observationField.trim(),
                          ])
                        )
                      : localStorage.setItem(
                          "observation-taglist",
                          JSON.stringify([
                            ...observations,
                            observationField.trim(),
                          ])
                        );
                    setObservationField("");
                  }
                }}
                value={observationField}
                placeholder="Write Observation here..."
              />
              {observationTagList?.map((each) => (
                <Tag
                  color="blue"
                  onClick={() => {
                    setObservationField(each);
                  }}
                >
                  {each}
                </Tag>
              ))}
            </div>
          </div>

          {/* Diagnosis */}

          <div className="mb-2 border rounded p-2">
            <div className="d-flex mb-1 justify-content-between align-items-center ">
              <h5 className="">Diagnosis</h5>
              <Upload
                {...props}
                onRemove={(file) => {
                  const newPrescriptionImgDocsList =
                    prescriptionImgDocs?.filter(
                      (each) => !each.includes(file?.name)
                    );
                  setPrescriptionImgDocs(newPrescriptionImgDocsList);
                }}
              >
                <Button icon={<UploadOutlined />} />
              </Upload>{" "}
            </div>
            <div>
              <div
                className={` ${
                  diagnosis?.length > 0 ? "border" : ""
                } p-2 mb-2 rounded`}
                style={{ flexWrap: "wrap" }}
              >
                {diagnosis?.map((each, index) => (
                  <div className="mx-3" key={index}>
                    &#8226; {each}
                  </div>
                ))}
              </div>

              <Input
                onChange={(e) => {
                  setDiagnosisField(e.target.value);
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && diagnosisField?.length > 0) {
                    e.preventDefault();
                    setDiagnosis([...diagnosis, diagnosisField.trim()]);

                    diagnosisTagList?.length > 0
                      ? localStorage.setItem(
                          "diagnosis-taglist",
                          JSON.stringify([
                            ...diagnosis,
                            ...diagnosisTagList,
                            diagnosisField.trim(),
                          ])
                        )
                      : localStorage.setItem(
                          "diagnosis-taglist",
                          JSON.stringify([...diagnosis, diagnosisField.trim()])
                        );
                    setDiagnosisField("");
                  }
                }}
                value={diagnosisField}
                placeholder="Write Diagnosis here..."
              />
              {diagnosisTagList?.map((each) => (
                <Tag
                  color="blue"
                  onClick={() => {
                    setDiagnosisField(each);
                  }}
                >
                  {each}
                </Tag>
              ))}
            </div>
          </div>
        </div>
        {/* <Divider /> */}

        <div className="border rounded p-1">
          <h5 className="">Prescription*</h5>
          <div
            style={{
              overflowX: "auto",
              // maxWidth: "100%",
            }}
          >
            {prescription?.length > 0 && (
              <table
                className="w-100"
                style={{
                  width: "100%",
                  whiteSpace: "nowrap",
                }}
              >
                <tr>
                  <th className="th-12" style={{ textAlign: "center" }}>
                    Type
                  </th>
                  <th className="th-12" style={{ textAlign: "center" }}>
                    Drug Name
                    <br /> & Composition
                  </th>
                  <th className="th-12" style={{ textAlign: "center" }}>
                    Route of Administration
                  </th>
                  <th className="th-12" style={{ textAlign: "center" }}>
                    Dosage frequency
                  </th>
                  <th className="th-12" style={{ textAlign: "center" }}>
                    Intake
                  </th>
                  <th className="th-12" style={{ textAlign: "center" }}>
                    Duration
                  </th>
                </tr>
                {prescription?.map((each, index) => (
                  <tr className="border rounded">
                    <td className="th-12 p-2">{each?.type}</td>
                    <td className="th-12">{each?.drug_name}</td>
                    <td className="th-12" style={{ color: "#0997FF" }}>
                      Oral
                      <Input
                        className="w-50 mx-1"
                        // value={each?.durationNumber}
                        onChange={(e) => {
                          console.log(e.target.value, "edc");
                          handlePropertyChange(
                            index,
                            "number_of_tablets",
                            e.target.value
                          );
                        }}
                      />
                      Tablet(s)
                    </td>
                    {/* <td className="th-12">
                </td> */}
                    <td className="th-12" style={{ color: "#0997FF" }}>
                      <Select
                        value={each?.frequency}
                        onChange={(e) =>
                          handlePropertyChange(index, "frequency", e)
                        }
                        style={{ width: 210 }}
                      >
                        <Option value="twice daily 1-0-1">
                          twice daily 1-0-1
                        </Option>
                        <Option value="three times a day 1-1-1">
                          three times a day 1-1-1
                        </Option>
                        <Option value="four times day 1-1-1-1">
                          four times day 1-1-1-1
                        </Option>
                        <Option value="every four hour">every four hour</Option>
                        <Option value="every 2 hour">every 2 hour</Option>
                        <Option value="every other hour">
                          every other hour
                        </Option>
                        <Option value="every day 1-0-0">every day 1-0-0</Option>
                        <Option value="every other day">every other day</Option>
                        <Option value="three times a week">
                          three times a week
                        </Option>
                        <Option value="immediately">immediately</Option>
                        <Option value="once a week">once a week</Option>
                        <Option value="twice a week">twice a week</Option>
                      </Select>
                    </td>
                    <td className="th-12" style={{ color: "#0997FF" }}>
                      <Select
                        value={each?.Intake}
                        onChange={(e) =>
                          handlePropertyChange(index, "Intake", e)
                        }
                        style={{ width: 120 }}
                      >
                        <Option value="After Food">After Food</Option>
                        <Option value="Before Food">Before Food</Option>
                      </Select>
                    </td>
                    <td
                      className="th-12 d-flex justify-content-between align-items-center p-2 mb-2"
                      style={{ color: "#0997FF" }}
                    >
                      <Input
                        className="w-25 mr-1"
                        // value={each?.durationNumber}
                        onChange={(e) => {
                          console.log(e.target.value, "edc");
                          handlePropertyChange(
                            index,
                            "durationNumber",
                            e.target.value
                          );
                        }}
                      />
                      <Select
                        value={each?.duration}
                        onChange={(e) =>
                          handlePropertyChange(index, "duration", e)
                        }
                        style={{ width: 120 }}
                      >
                        <Option value="Days(s)">Days(s)</Option>
                        <Option value="Week(s)">Week(s)</Option>
                        <Option value="Month(s)">Month(s)</Option>
                      </Select>
                      <DeleteOutlined
                        style={{ color: "red" }}
                        onClick={() => handleRemovePrescrip(index)}
                      />
                    </td>
                  </tr>
                ))}
              </table>
            )}

            <AutoComplete
              className="w-100 my-2"
              value={value}
              options={options}
              style={{ width: 200 }}
              onSelect={onSelect}
              placeholder="Search Drug..."
              onChange={(newValue) => {
                setValue(newValue);
              }}
            />
          </div>
        </div>
      </div>

      <Divider className="" />

      <div className="mb-2 border rounded p-2">
        <h5 className="">Files</h5>

        <div className="d-flex justify-content-around align-items-center">
          <Upload
            {...props}
            onRemove={(file) => {
              const newPrescriptionImgDocsList = prescriptionImgDocs?.filter(
                (each) => !each.includes(file?.name)
              );
              setPrescriptionImgDocs(newPrescriptionImgDocsList);
            }}
          >
            <Button icon={<UploadOutlined />}>Click to Upload</Button>
          </Upload>
        </div>
      </div>

      <Divider className="" />

      {/* Advice */}

      <div className="mb-2 border rounded p-2">
        <div className="d-flex mb-1 justify-content-between align-items-center ">
          <h5 className="">Advice</h5>
          <Upload
            {...props}
            onRemove={(file) => {
              const newPrescriptionImgDocsList = prescriptionImgDocs?.filter(
                (each) => !each.includes(file?.name)
              );
              setPrescriptionImgDocs(newPrescriptionImgDocsList);
            }}
          >
            <Button icon={<UploadOutlined />} />
          </Upload>{" "}
        </div>
        <div>
          <div
            className={` ${
              advice?.length > 0 ? "border" : ""
            } p-2 mb-2 rounded`}
            style={{ flexWrap: "wrap" }}
          >
            {advice?.map((each, index) => (
              <div className="mx-3" key={index}>
                &#8226; {each}
              </div>
            ))}
          </div>
          <Input
            onChange={(e) => {
              setAdviceField(e.target.value);
            }}
            onKeyPress={(e) => {
              if (e.key === "Enter" && adviceField?.length > 0) {
                e.preventDefault();
                setAdvice([...advice, adviceField.trim()]);
                adviceTagList?.length > 0
                  ? localStorage.setItem(
                      "advice-taglist",
                      JSON.stringify([
                        ...advice,
                        ...adviceTagList,
                        adviceField.trim(),
                      ])
                    )
                  : localStorage.setItem(
                      "advice-taglist",
                      JSON.stringify([...advice, adviceField.trim()])
                    );
                setAdviceField("");
              }
            }}
            value={adviceField}
            placeholder="Write Advice here..."
          />

          {adviceTagList?.map((each) => (
            <Tag
              color="blue"
              onClick={() => {
                setAdviceField(each);
              }}
            >
              {each}
            </Tag>
          ))}
        </div>
      </div>

      {/* .....Special instruction....... */}

      <div className="mb-2 border rounded p-2">
        <div className="d-flex mb-1 justify-content-between align-items-center ">
          <h5 className="">Instruction</h5>
          <Upload
            {...props}
            onRemove={(file) => {
              const newPrescriptionImgDocsList = prescriptionImgDocs?.filter(
                (each) => !each.includes(file?.name)
              );
              setPrescriptionImgDocs(newPrescriptionImgDocsList);
            }}
          >
            <Button icon={<UploadOutlined />} />
          </Upload>{" "}
        </div>
        <div>
          <div
            className={` ${
              instruction?.length > 0 ? "border" : ""
            } p-2 mb-2 rounded`}
            style={{ flexWrap: "wrap" }}
          >
            {instruction?.map((each, index) => (
              <div className="mx-3" key={index}>
                &#8226; {each}
              </div>
            ))}
          </div>
          <Input
            onChange={(e) => {
              setInstructionField(e.target.value);
            }}
            onKeyPress={(e) => {
              if (e.key === "Enter" && instructionField?.length > 0) {
                e.preventDefault();
                setInstruction([...instruction, instructionField.trim()]);
                instructionTagList?.length > 0
                  ? localStorage.setItem(
                      "instruction-taglist",
                      JSON.stringify([
                        ...instruction,
                        ...instructionTagList,
                        instructionField.trim(),
                      ])
                    )
                  : localStorage.setItem(
                      "instruction-taglist",
                      JSON.stringify([...instruction, instructionField.trim()])
                    );
                setInstructionField("");
              }
            }}
            value={instructionField}
            placeholder="Write Instruction here..."
          />

          {instructionTagList?.map((each) => (
            <Tag
              color="blue"
              onClick={() => {
                setInstructionField(each);
              }}
            >
              {each}
            </Tag>
          ))}
        </div>
      </div>

      {/* ....Next follow up.... */}

      <div>
        <p className="mb-1"> Next follow up</p>
        <div className="mb-2 border rounded p-2">
          <Radio.Group
            className="d-flex align-items-center"
            onChange={(e) => {
              console.log("radio checked", e.target.value);
              setNextFollowUp(e.target.value);
              setDays(null);
            }}
            value={nextFollowUp}
          >
            <Radio
              value={1}
              className="d-flex  justify-content-between align-items-center"
            >
              By Days
              <Input
                className="ml-1"
                onChange={(e) => setDays(e.target.value)}
                type="number"
                style={{
                  width: 50,
                }}
                // onBlur={handleBlur}
                maxLength={3}
              />
            </Radio>
            <div>
              <Radio value={2}>By Date</Radio>
              <DatePicker
                onChange={(e) => {
                  setSelectedDate(e);
                  setDays(null);
                }}
                defaultValue={dayjs()}
              />
            </div>
          </Radio.Group>
        </div>
      </div>

      <Divider className="" />

      <div>
        <div className="d-flex justify-content-between align-items-center">
          <p className="mb-1">Instruction stamp</p>
          <button>+ Add New</button>
        </div>
        <div></div>
      </div>
    </div>
  );
}

// function formatByteArray(byteArray) {
//   return byteArray.reduce(
//     (formattedString, byte) =>
//       formattedString + byte.toString(16).padStart(2, "0") + " ",
//     ""
//   );
// }

export default PrescriptionModel;
