import { mount } from "cypress/vue";

import "./commands";
import "../../../src/index.css";

Cypress.Commands.add("mount", mount);
