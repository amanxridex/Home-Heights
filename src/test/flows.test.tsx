import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "../App";
import { STORAGE_KEYS } from "../lib/storage";

function renderApp(initialRoute = "/") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe("Home Heights — Core User Flows", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("filters listings by location, property type, price band, and recovers from empty state", async () => {
    const user = userEvent.setup();
    renderApp("/listings");

    expect(screen.getByText(/Showing 9 of 9 residences/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Location/i), "Austin");
    expect(screen.getByText(/Showing 2 of 9 residences/i)).toBeInTheDocument();
    expect(screen.getByText("Solaris Sky Penthouse")).toBeInTheDocument();
    expect(screen.getByText("Congress Terrace Townhouse")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Property Type/i), "Penthouse");
    expect(screen.getByText(/Showing 1 of 9 residence/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Price Band/i), "Under1M");
    expect(screen.getByText(/No residences match those filters/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset Filters/i }));
    expect(screen.getByText(/Showing 9 of 9 residences/i)).toBeInTheDocument();
  });

  it("filters listings by min/max price and keyword search", async () => {
    const user = userEvent.setup();
    renderApp("/listings");

    await user.type(screen.getByLabelText(/Min Price/i), "3000000");
    expect(screen.getByText(/Showing 2 of 9 residences/i)).toBeInTheDocument();
    expect(screen.getByText("Solaris Sky Penthouse")).toBeInTheDocument();
    expect(screen.getByText("Marina Azure Villa")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Min Price/i));
    await user.type(screen.getByLabelText(/Keyword/i), "foundry");
    expect(screen.getByText(/Showing 1 of 9 residence/i)).toBeInTheDocument();
    expect(screen.getByText("Foundry North Loft")).toBeInTheDocument();
  });

  it("navigates the listing detail photo gallery and toggles fullscreen lightbox", async () => {
    const user = userEvent.setup();
    renderApp("/listings/solaris-sky-penthouse-austin");

    expect(screen.getByRole("heading", { name: "Solaris Sky Penthouse" })).toBeInTheDocument();
    expect(screen.getByText(/01 \/ 04/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Next photo/i }));
    expect(screen.getByText(/02 \/ 04/)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /View photo 4/i }));
    expect(screen.getByText(/04 \/ 04/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Fullscreen/i }));
    expect(
      screen.getByRole("dialog", { name: /Fullscreen property photo viewer/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Close$/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: /Fullscreen property photo viewer/i })
      ).not.toBeInTheDocument();
    });
  });

  it("validates and submits a simulated viewing booking and persists it in localStorage", async () => {
    const user = userEvent.setup();
    renderApp("/listings/marina-azure-villa-miami");

    // Trigger validation errors
    await user.click(screen.getByRole("button", { name: /Confirm Simulated Viewing/i }));
    expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();

    // Fill valid booking details
    await user.type(screen.getByLabelText(/Full Name/i), "Alex Rivera");
    await user.type(screen.getByLabelText(/^Email/i), "alex@example.com");
    await user.selectOptions(screen.getByLabelText(/Time Slot/i), "03:00 PM");
    await user.selectOptions(screen.getByLabelText(/Tour Format/i), "Live video");
    await user.selectOptions(screen.getByLabelText(/Attendees/i), "3");
    await user.click(screen.getByRole("button", { name: /Confirm Simulated Viewing/i }));

    const receiptHeading = screen.getByText(/Viewing Reserved \(Demo\)/i);
    const receiptCard = receiptHeading.closest("[role='status']") as HTMLElement;
    expect(within(receiptCard).getByText(/03:00 PM/)).toBeInTheDocument();
    expect(within(receiptCard).getByText(/Live video/)).toBeInTheDocument();

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.bookings) ?? "[]");
    expect(stored).toHaveLength(1);
    expect(stored[0].fullName).toBe("Alex Rivera");
    expect(stored[0].simulated).toBe(true);
  });

  it("validates and submits a simulated inquiry, then shows it on My Requests and supports Reset Demo", async () => {
    const user = userEvent.setup();
    renderApp("/listings/alder-light-townhouse-seattle#inquiry");

    await user.click(screen.getByRole("tab", { name: /Send Inquiry/i }));

    // Trigger validation
    await user.click(screen.getByRole("button", { name: /Submit Simulated Inquiry/i }));
    expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), "Morgan Ellis");
    await user.type(screen.getByLabelText(/^Email/i), "morgan@example.com");
    await user.type(screen.getByLabelText(/Phone/i), "206-555-0199");
    await user.selectOptions(screen.getByLabelText(/Preferred Contact/i), "Phone");
    await user.click(screen.getByRole("button", { name: /Submit Simulated Inquiry/i }));

    expect(screen.getByText(/Inquiry Recorded \(Demo\)/i)).toBeInTheDocument();

    // Navigate to My Requests page
    await user.click(screen.getByRole("link", { name: /View in My Requests/i }));
    expect(screen.getByRole("heading", { name: /My Requests & Shortlist/i })).toBeInTheDocument();
    expect(screen.getByText("Morgan Ellis")).toBeInTheDocument();
    expect(screen.getByText("Alder Light Townhouse")).toBeInTheDocument();

    // Reset Demo Data clears simulated requests
    const header = screen.getByRole("banner");
    await user.click(within(header).getByRole("button", { name: /Reset Demo/i }));
    expect(screen.getByText(/No inquiries submitted yet/i)).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.inquiries)).toBe("[]");
  });

  it("supports shortlisting residences and opening/closing the Demo Guide drawer with Escape", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.click(
      screen.getByRole("button", { name: /Save Solaris Sky Penthouse/i })
    );
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.savedIds) ?? "[]")).toContain(
      "hh-101"
    );

    const banner = screen.getByRole("region", { name: /Demo environment notice/i });
    await user.click(within(banner).getByRole("button", { name: /Demo Guide/i }));
    expect(screen.getByRole("dialog", { name: /Client Demo Guide/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Client Demo Guide/i })).not.toBeInTheDocument();
    });
  });

  it("rotates the neighborhood word drum and spotlights residences on the home page", async () => {
    const user = userEvent.setup();
    renderApp("/");

    const spotlight = screen.getByRole("region", { name: /Signature residence spotlight/i });
    await user.click(within(spotlight).getByRole("button", { name: /Next spotlight residence/i }));
    expect(within(spotlight).getByText("02 / 05")).toBeInTheDocument();

    await user.click(within(spotlight).getByRole("tab", { name: /Highlights/i }));
    expect(within(spotlight).getByText(/Saltwater horizon infinity pool/i)).toBeInTheDocument();

    const drum = screen.getByRole("region", { name: /Neighborhood cylinder showcase/i });
    await user.click(within(drum).getByRole("button", { name: /Next neighborhood/i }));
    expect(within(drum).getByText(/Explore Markets · 02 \/ 05/i)).toBeInTheDocument();
  });
});
