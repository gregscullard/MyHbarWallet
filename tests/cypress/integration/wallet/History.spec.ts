describe("History", () => {
    const { KEY_PRIVATE_KEY, KEY_ACCOUNT_ID } = Cypress.expose();
    const operatorCreds = { operatorKey: KEY_PRIVATE_KEY, operatorAccountId: KEY_ACCOUNT_ID };

    beforeEach(() => {
        cy.viewport("macbook-13");

        // Login with Testnet credentials
        cy.visit("/");
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        cy.login(operatorCreds);
    });

    it("lists the transactions of the account and links to HashScan", () => {
        cy.get("[data-cy-history]")
            .filter(":visible")
            .click();

        // The transactions come from the mirror node
        cy.get("a[href*='/history/transaction/']", { timeout: 20000 })
            .filter(":visible")
            .should("have.length.greaterThan", 0);

        // The account on HashScan
        cy.get("a[href*='hashscan.io']")
            .filter(":visible")
            .first()
            .should("have.attr", "href", `https://hashscan.io/testnet/account/${KEY_ACCOUNT_ID}`)
            .should("have.attr", "target", "_blank");
    });

    it("shows the details of a transaction and links to HashScan", () => {
        cy.get("[data-cy-history]")
            .filter(":visible")
            .click();

        cy.get("a[href*='/history/transaction/']", { timeout: 20000 })
            .filter(":visible")
            .first()
            .click();

        cy.contains("Success", { timeout: 20000 }).should("exist");
        cy.get("a[href*='hashscan.io/testnet/transaction/']")
            .should("have.attr", "target", "_blank");
    });
});
