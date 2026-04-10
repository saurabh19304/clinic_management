import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { message } from "antd";
import SelectOffice from "./index";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";

jest.mock("axios", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
}));
jest.mock("antd", () => {
  const actual = jest.requireActual("antd");
  return {
    ...actual,
    Avatar: ({ children }) => <div data-testid="avatar">{children}</div>,
    Dropdown: ({ children }) => <div>{children}</div>,
  };
});
jest.mock("../../../context/auth-context", () => ({
  useAuth: jest.fn(),
}));
jest.mock("../../../context/data-context", () => ({
  useData: jest.fn(),
}));
jest.mock("./BranchLoading", () => () => <div data-testid="branch-loading" />);
jest.mock("../../component/Dashboard/MiniOnboardingModal", () => (props) =>
  props.ONBOARDING_NOT_COMPLETE ? (
    <div
      data-testid={props.onlyClinic ? "create-clinic-modal" : "mini-onboarding-modal"}
    />
  ) : null
);
jest.mock("antd/es/tabs/TabPane", () => (props) => <div>{props.children}</div>);
jest.mock("qrcode.react", () => (props) => (
  <div data-testid="qr-code">{props.value}</div>
));

const axios = require("axios");

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;
});

describe("SelectOffice - subscription validation", () => {
  const dispatchMock = jest.fn();
  const logoutHandlerMock = jest.fn();
  const authDispatchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(message, "warning").mockImplementation(jest.fn());
    axios.get.mockResolvedValue({
      data: [
        {
          id: 11,
          branch: "Main",
          establishment_name: "Clinic Alpha",
          owner_details_address: { address: "Addr 1" },
          roles: { id: 7, name: "ROLE_DOCTOR" },
        },
      ],
    });

    useData.mockReturnValue({
      dataState: {
        selectedBranch: 11,
      },
      dispatch: dispatchMock,
    });

    useAuth.mockReturnValue({
      currUser: {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        hasActiveSubscription: false,
        roles: { id: 7 },
      },
      logoutHandler: logoutHandlerMock,
      dispatch: authDispatchMock,
    });
  });

  test("shows validation message and does not open onboarding modal when user has no active subscription", async () => {
    render(
      <MemoryRouter>
        <SelectOffice />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith("apiV1/user-branch/");
    });

    const newClinicButton = screen.getByRole("button", {
      name: /new clinic\/ hospital/i,
    });

    await userEvent.click(newClinicButton);

    expect(message.warning).toHaveBeenCalledWith(
      "You need an active subscription to add a new clinic/hospital."
    );
    expect(
      screen.queryByTestId("create-clinic-modal")
    ).not.toBeInTheDocument();
  });

  test("opens a clinic-specific QR modal from the office address action", async () => {
    render(
      <MemoryRouter>
        <SelectOffice />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith("apiV1/user-branch/");
    });

    await screen.findByText("Clinic Alpha");

    const qrButton = screen.getByRole("button", {
      name: /show qr code for clinic alpha/i,
    });

    await userEvent.click(qrButton);

    expect(screen.getByTestId("clinic-qr-modal")).toBeInTheDocument();
    expect(screen.getByTestId("qr-code")).toHaveTextContent(
      "http://localhost:3000/search-listing?is_hospital=false&branch_id=11&clinic_id=11"
    );
    expect(screen.getByTestId("qr-code")).toHaveTextContent("clinic=Clinic+Alpha");
  });
});
