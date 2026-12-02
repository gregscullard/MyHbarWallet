import { CreateAccountResponse, CreateTokenResponse } from "../../support/commands";

describe("Tool: Send Token", () => {
    // get key account information from the cypress env
    const { KEY_PRIVATE_KEY, KEY_ACCOUNT_ID } = Cypress.expose();

    //assign those credentials to an object
    const operatorCreds = { operatorKey: KEY_PRIVATE_KEY, operatorAccountId: KEY_ACCOUNT_ID };

    beforeEach(() => {
        cy.viewport("macbook-13");

        // Login with Testnet credentials
        cy.visit("/");
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        cy.login(operatorCreds);

        // Navigate from Home to the Send page
        cy.get("[data-cy-send]")
            .filter(":visible")
            .click()
            .get("[data-cy-transfer-form]")
            .filter(":visible");
    });

    // Fills in the transfer form, sends and confirms it, the success message
    // has to mention the receiving account
    function send(accountId: string, assetId: string | null, amount: string) {
        cy.get("[data-cy-transfer-to] input")
            .click()
            .type(accountId);

        if (assetId != null) {
            cy.get("[data-cy-asset-selector]")
                .click()
                .get(`[data-cy-selector-asset="${assetId}"]`)
                .click();
        }

        cy.get("[data-cy-asset-amount]")
            .type(amount)
            // The Send button opens the confirmation of the transfers
            .get("[data-cy-send-button]")
            .click()
            .get("[data-cy-confirm-transfer]")
            .filter(":visible")
            .click()
            .get("[data-cy-success-message]")
            .should("be.visible")
            .should("contain", accountId);
    }

    it("can send a token", () => {
        // Create a temporary account to send to
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        cy.createAccount({ ...operatorCreds, initialBalance: 1 }).then((resp: CreateAccountResponse) => {
            const accountId = resp.accountId?.toString() ?? "";

            // create a token, the operator is its treasury
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            cy.createToken(operatorCreds).then((resp: CreateTokenResponse) => {
                const tokenId = resp.tokenId.toString();

                // the receiving account has to be associated with the token,
                // it has the same key as the operator
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                cy.associateToken({
                    operatorKey: operatorCreds.operatorKey,
                    operatorAccountId: operatorCreds.operatorAccountId,
                    accountId: accountId,
                    tokenIds: [tokenId],
                }).then(() => {
                    // The wallet reads the account's tokens from the mirror
                    // node, which lags the network by a few seconds
                    cy.wait(6000);
                    // @ts-expect-error the store is exposed on the window by the app
                    cy.window().its("$store").invoke("requestAccountBalance");

                    send(accountId, tokenId, "1");
                    cy.get("[data-cy-success-message]").should("contain", tokenId);
                });
            });
        });
    });

    it("can send hbar", () => {
        // Create a temporary account to send to
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        cy.createAccount({ ...operatorCreds, initialBalance: 1 }).then((resp: CreateAccountResponse) => {
            send(resp.accountId?.toString() ?? "", null, "1");
        });
    });
});
