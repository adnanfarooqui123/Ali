// ==UserScript==
// @name         LLM Intent, Workflow & Sub-Intent Auto-Fill
// @namespace    http://tampermonkey.net/
// @author       Ali
// @version      10.0
// @description  Auto-fill with Add/Delete custom options
// @match        https://abc-mlops.beta.harmony.a2z.com/*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
    'use strict';

    function getCustomOptions(key) {
        try {
            const stored = localStorage.getItem('tm_custom_' + key);
            return stored ? JSON.parse(stored) : [];
        } catch (e) { return []; }
    }

    function saveCustomOptions(key, options) {
        localStorage.setItem('tm_custom_' + key, JSON.stringify(options));
    }

    function removeCustomOption(key, value) {
        let customs = getCustomOptions(key);
        customs = customs.filter(o => o !== value);
        saveCustomOptions(key, customs);
    }

    const SIMPLE_CONFIGS = {
        llmIntent: {
            radioId: ':r2j:',
            pickerTitle: '📋 Select Accurate llmIntent',
            fieldPlaceholder: 'correct llmIntent',
            fieldLabel: 'Accurate llmIntent',
            options: [
                'abfeatures_static_help',
                'savings_agent',
                'order_related_help',
                'customer_service',
                'out_of_scope',
                'need_more_info',
                'general_business_support',
                'greeting',
                'conclude_chat',
                'language_guardrails_hit',
                'triggered_guardrail'
            ]
        },
        llmWorkflow: {
            radioId: ':r2o:',
            pickerTitle: '📋 Select Accurate llmWorkflow',
            fieldPlaceholder: 'correct llmWorkflow',
            fieldLabel: 'Accurate llmWorkflow',
            options: [
                'greeting',
                'understand_customer_question',
                'route_to_CS',
                'route_to_CSAI',
                'abfeature_response_using_knowledge_base',
                'abfeature_response_outside_knowledge_base',
                'conclude_conversation',
                'out_of_scope',
                'general_AB_support',
                'triggered_guardrail',
                'savings_agent_data_driven',
                'language_guardrails_hit',
                'concise_recommend_business_prime_plan'
            ]
        }
    };

    const SUB_INTENT_RADIO_ID = ':r2t:';

    const HVA_MAP = {
        'Single Sign On (SSO)': [
            'SSO: What is it/Benefits overview',
            'SSO: Setup and configuration',
            'SSO: Login/authentication issues',
            'SSO: Add/manage users',
            'SSO: Integration problems (IdP, Account Authority)',
            'SSO: Disable or remove SSO',
            'SSO: Other issues'
        ],
        'Subscribe & Save': [
            'Subscribe & Save: What is it/Benefits overview',
            'Subscribe & Save: Set up subscription',
            'Subscribe & Save: Modify subscription (frequency/quantity)',
            'Subscribe & Save: Cancel or skip delivery',
            'Subscribe & Save: Discounts and pricing',
            'Subscribe & Save: Payment issues (PBI integration)',
            'Subscribe & Save: Other issues'
        ],
        'Account Authority': [
            'Account Authority: What is it/Benefits overview',
            'Account Authority: Setup and domain verification',
            'Account Authority: Consolidate/manage accounts',
            'Account Authority: User permissions',
            'Account Authority: Spending visibility',
            'Account Authority: Disable or remove',
            'Account Authority: Other issues',
            'Account Authority: Linking/Unlinking Accounts'
        ],
        'Business Order Information (BOI)': [
            'BOI: What is it/Benefits overview',
            'BOI: Configure fields and dropdowns',
            'BOI: Cost center/project codes setup',
            'BOI: Make fields required/optional',
            'BOI: Reporting and data export',
            'BOI: Integration issues',
            'BOI: Other issues',
            'BOI: Delivery related / preferences'
        ],
        'Custom Quotes': [
            'Custom Quotes: What is it/Benefits overview',
            'Custom Quotes: Check eligibility ($10k/999 units)',
            'Custom Quotes: Request a quote',
            'Custom Quotes: Track/manage quotes',
            'Custom Quotes: Accept or negotiate pricing',
            'Custom Quotes: Seller issues',
            'Custom Quotes: Other issues'
        ],
        '3-Way Match': [
            '3-Way Match: What is it/Benefits overview',
            '3-Way Match: Setup and configuration',
            '3-Way Match: Confirm deliveries',
            '3-Way Match: Invoice reconciliation issues',
            '3-Way Match: Mobile app usage',
            '3-Way Match: Reports and audit trail',
            '3-Way Match: Other issues'
        ],
        'Business Lists': [
            'Business Lists: What is it/Benefits overview',
            'Business Lists: Create and manage lists',
            'Business Lists: Share lists with team',
            'Business Lists: Add/remove items',
            'Business Lists: Bulk ordering from lists',
            'Business Lists: Integration with policies',
            'Business Lists: Other issues'
        ],
        'ATEP (Tax Exemption)': [
            'ATEP: What is it/Benefits overview',
            'ATEP: Check eligibility (nonprofit/gov/edu/reseller)',
            'ATEP: Upload/manage certificates',
            'ATEP: Tax not exempted (troubleshooting)',
            'ATEP: Certificate renewal/expiration',
            'ATEP: Multi-state setup',
            'ATEP: Other issues'
        ],
        'Pay by Invoice (PBI)': [
            'PBI: What is it/Benefits overview',
            'PBI: Check eligibility/credit approval',
            'PBI: Payment terms and credit limits',
            'PBI: Make a payment',
            'PBI: Overdue/billing issues',
            'PBI: Integration with other features',
            'PBI: Payment methods',
            'PBI: Other issues'
        ],
        'Guided Buying': [
            'Guided Buying: What is it/Benefits overview',
            'Guided Buying: Check eligibility (Prime requirement)',
            'Guided Buying: Create/modify policies',
            'Guided Buying: Approval workflows',
            'Guided Buying: Policy not working (troubleshooting)',
            'Guided Buying: Spending limits and restrictions',
            'Guided Buying: Other issues'
        ],
        'Business Prime': [
            'Business Prime: What is it/Benefits overview',
            'Business Prime: Choose/compare plans',
            'Business Prime: Sign up or upgrade',
            'Business Prime: Cancel or downgrade',
            'Business Prime: Spend visibility/analytics',
            'Business Prime: Extended features (PBI terms, Guided Buying)',
            'Business Prime: Billing and renewal',
            'Business Prime: Account status',
            'Business Prime: Non profit organisations',
            'Business Prime: Other issues'
        ],
        'General Amazon Business': [
            'General Amazon Business: What is it/Benefits overview',
            'General Amazon Business: Account registration/setup',
            'General Amazon Business: Check eligibility for business account',
            'General Amazon Business: User management and permissions',
            'General Amazon Business: Billing and invoicing',
            'General Amazon Business: Analytics and reporting',
            'General Amazon Business: Integration (ERP/procurement systems)',
            'General Amazon Business: Feature not working (general troubleshooting)',
            'General Amazon Business: Other account issues'
        ],
        'Quantity Discounts': [
            'Quantity Discounts: What is it/Benefits',
            'Quantity Discounts: Quantity Requirements',
            'Quantity Discounts: Purchase Conditions',
            'Quantity Discounts: Seller confirmations'
        ],
        'Add User': [
            'Manage users',
            'Add user: User roles and permissions'
        ]
    };

    GM_addStyle(`
        #tm-overlay {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 99998;
            display: none;
        }
        .tm-picker {
            position: fixed;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            background: #fff;
            border: 2px solid #0073bb;
            border-radius: 10px;
            padding: 20px;
            z-index: 99999;
            display: none;
            box-shadow: 0 8px 30px rgba(0,0,0,0.3);
            min-width: 440px;
            max-height: 80vh;
            overflow-y: auto;
            font-family: Arial, sans-serif;
        }
        .tm-picker h3 {
            margin: 0 0 12px; font-size: 15px; color: #0073bb;
            border-bottom: 1px solid #ddd; padding-bottom: 8px;
        }
        .tm-picker .tm-search {
            width: 100%; padding: 8px 10px; margin-bottom: 10px;
            border: 1px solid #ccc; border-radius: 6px;
            font-size: 13px; box-sizing: border-box;
        }
        .tm-picker .tm-search:focus {
            outline: none; border-color: #0073bb;
            box-shadow: 0 0 0 2px rgba(0,115,187,0.2);
        }
        .tm-picker .tm-opt-row {
            display: flex; align-items: center; gap: 6px;
            margin-bottom: 5px;
        }
        .tm-picker .tm-opt {
            flex: 1; padding: 9px 12px;
            background: #f4f6f8;
            border: 1px solid #d5dbdb; border-radius: 6px;
            cursor: pointer; text-align: left; font-size: 13px;
            color: #16191f; box-sizing: border-box;
        }
        .tm-picker .tm-opt:hover { background: #0073bb; color: #fff; border-color: #0073bb; }
        .tm-picker .tm-opt-custom { background: #fef8e7; border-color: #f5a623; }
        .tm-picker .tm-opt-custom:hover { background: #f5a623; color: #fff; }
        .tm-picker .tm-del-btn {
            padding: 6px 10px; background: #ff4d4d; color: #fff;
            border: none; border-radius: 6px; cursor: pointer;
            font-size: 14px; font-weight: bold; line-height: 1;
            flex-shrink: 0; transition: background 0.15s;
        }
        .tm-picker .tm-del-btn:hover { background: #cc0000; }
        .tm-picker .tm-cancel {
            display: block; width: 100%; padding: 9px 12px;
            margin-top: 8px; background: #d13212; color: #fff;
            border: none; border-radius: 6px; cursor: pointer;
            font-size: 13px; font-weight: bold; box-sizing: border-box;
        }
        .tm-picker .tm-cancel:hover { background: #a82a10; }
        .tm-picker .tm-hide { display: none !important; }
        .tm-picker .tm-back {
            display: block; width: 100%; padding: 9px 12px;
            margin-top: 8px; background: #545b64; color: #fff;
            border: none; border-radius: 6px; cursor: pointer;
            font-size: 13px; font-weight: bold; box-sizing: border-box;
        }
        .tm-picker .tm-back:hover { background: #3d4148; }
        .tm-picker .tm-step-label {
            font-size: 11px; color: #879596; margin-bottom: 8px;
            text-transform: uppercase; letter-spacing: 1px;
        }
        .tm-picker .tm-hva-badge {
            display: inline-block; background: #e7f4ff; color: #0073bb;
            padding: 4px 10px; border-radius: 12px; font-size: 12px;
            margin-bottom: 10px; font-weight: bold;
        }
        .tm-add-section {
            margin-top: 10px; padding-top: 10px;
            border-top: 1px dashed #ccc;
        }
        .tm-add-row { display: flex; gap: 6px; align-items: center; }
        .tm-add-input {
            flex: 1; padding: 8px 10px;
            border: 1px solid #ccc; border-radius: 6px;
            font-size: 13px; box-sizing: border-box;
        }
        .tm-add-input:focus {
            outline: none; border-color: #1d8102;
            box-shadow: 0 0 0 2px rgba(29,129,2,0.2);
        }
        .tm-add-btn {
            padding: 8px 16px; background: #1d8102; color: #fff;
            border: none; border-radius: 6px; cursor: pointer;
            font-size: 13px; font-weight: bold; white-space: nowrap;
        }
        .tm-add-btn:hover { background: #168001; }
        .tm-add-label {
            font-size: 12px; color: #1d8102; margin-bottom: 6px;
            font-weight: bold;
        }
        .tm-custom-label {
            font-size: 11px; color: #879596; margin: 8px 0 4px;
            text-transform: uppercase; letter-spacing: 1px;
            border-top: 1px dashed #ddd; padding-top: 8px;
        }
        #tm-badge {
            position: fixed; bottom: 15px; right: 15px;
            background: #0073bb; color: #fff;
            padding: 8px 16px; border-radius: 20px;
            font-size: 12px; z-index: 99997;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            font-family: Arial, sans-serif;
            cursor: default;
        }
        /* Delete confirmation */
        .tm-confirm-overlay {
            position: fixed; top:0; left:0; right:0; bottom:0;
            background: rgba(0,0,0,0.6); z-index: 100001; display:flex;
            align-items: center; justify-content: center;
        }
        .tm-confirm-box {
            background: #fff; border-radius: 10px; padding: 24px;
            box-shadow: 0 8px 30px rgba(0,0,0,0.3);
            min-width: 340px; font-family: Arial, sans-serif;
            text-align: center;
        }
        .tm-confirm-box h4 { margin: 0 0 8px; color: #d13212; font-size: 16px; }
        .tm-confirm-box p { margin: 0 0 16px; font-size: 13px; color: #545b64; word-break: break-word; }
        .tm-confirm-box .tm-confirm-val {
            background: #fef8e7; padding: 6px 12px; border-radius: 6px;
            font-weight: bold; color: #16191f; display: inline-block;
            margin-bottom: 12px; font-size: 13px;
        }
        .tm-confirm-btns { display: flex; gap: 10px; justify-content: center; }
        .tm-confirm-btns button {
            padding: 8px 24px; border: none; border-radius: 6px;
            font-size: 13px; font-weight: bold; cursor: pointer;
        }
        .tm-confirm-yes { background: #d13212; color: #fff; }
        .tm-confirm-yes:hover { background: #a82a10; }
        .tm-confirm-no { background: #e8e8e8; color: #16191f; }
        .tm-confirm-no:hover { background: #d0d0d0; }
    `);

    const badge = document.createElement('div');
    badge.id = 'tm-badge';
    badge.textContent = '🟢 TM v10 Active';
    document.body.appendChild(badge);

    const overlay = document.createElement('div');
    overlay.id = 'tm-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', hideAllPickers);

    // ═══════════════════════════════════════════════
    //  DELETE CONFIRMATION DIALOG
    // ═══════════════════════════════════════════════

    function showDeleteConfirm(value, onConfirm) {
        const confirmOverlay = document.createElement('div');
        confirmOverlay.className = 'tm-confirm-overlay';

        confirmOverlay.innerHTML = `
            <div class="tm-confirm-box">
                <h4>🗑️ Delete Custom Option?</h4>
                <div class="tm-confirm-val">${value}</div>
                <p>This will permanently remove this custom option.</p>
                <div class="tm-confirm-btns">
                    <button class="tm-confirm-yes">🗑️ Delete</button>
                    <button class="tm-confirm-no">Cancel</button>
                </div>
            </div>
        `;

        document.body.appendChild(confirmOverlay);

        confirmOverlay.querySelector('.tm-confirm-yes').addEventListener('click', () => {
            confirmOverlay.remove();
            onConfirm();
        });

        confirmOverlay.querySelector('.tm-confirm-no').addEventListener('click', () => {
            confirmOverlay.remove();
        });
    }

    // ═══════════════════════════════════════════════
    //  SIMPLE PICKERS (llmIntent + llmWorkflow)
    // ═══════════════════════════════════════════════

    const simplePickers = {};

    function buildSimplePicker(key) {
        const config = SIMPLE_CONFIGS[key];
        const customOpts = getCustomOptions(key);
        const allOptions = [...config.options, ...customOpts];

        // Remove old picker if exists
        const old = document.getElementById(`tm-picker-${key}`);
        if (old) old.remove();

        const picker = document.createElement('div');
        picker.className = 'tm-picker';
        picker.id = `tm-picker-${key}`;

        let html = `<h3>${config.pickerTitle}</h3>`;
        html += `<input type="text" class="tm-search" placeholder="🔍 Search..." />`;

        // Built-in options (no delete)
        config.options.forEach(opt => {
            html += `<div class="tm-opt-row" data-search="${opt.toLowerCase()}">`;
            html += `<button class="tm-opt tm-select-opt" data-val="${opt}">${opt}</button>`;
            html += `</div>`;
        });

        // Custom options (with delete)
        if (customOpts.length > 0) {
            html += `<div class="tm-custom-label">⭐ Custom Options</div>`;
            customOpts.forEach(opt => {
                html += `<div class="tm-opt-row" data-search="${opt.toLowerCase()}">`;
                html += `<button class="tm-opt tm-opt-custom tm-select-opt" data-val="${opt}">⭐ ${opt}</button>`;
                html += `<button class="tm-del-btn" data-del="${opt}" title="Delete this option">✕</button>`;
                html += `</div>`;
            });
        }

        html += `<div class="tm-add-section"><div class="tm-add-label">➕ Add Custom Option</div>`;
        html += `<div class="tm-add-row"><input type="text" class="tm-add-input" placeholder="Type new option..." />`;
        html += `<button class="tm-add-btn">ADD</button></div></div>`;
        html += `<button class="tm-cancel">✖ Cancel</button>`;
        picker.innerHTML = html;
        document.body.appendChild(picker);

        const searchBox = picker.querySelector('.tm-search');
        const optRows = picker.querySelectorAll('.tm-opt-row');
        const selectBtns = picker.querySelectorAll('.tm-select-opt');
        const delBtns = picker.querySelectorAll('.tm-del-btn');

        // Search
        searchBox.addEventListener('input', function () {
            const q = this.value.toLowerCase();
            optRows.forEach(row => {
                row.classList.toggle('tm-hide', !row.dataset.search.includes(q));
            });
        });

        picker.querySelector('.tm-cancel').addEventListener('click', hideAllPickers);

        // Select option
        selectBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                const val = this.dataset.val;
                setTimeout(() => {
                    const input = findFieldByConfig(config);
                    if (input) {
                        smartFill(input, val);
                        hideAllPickers();
                        showToast(`✅ ${key}: ${val}`);
                    } else {
                        alert(`❌ Cannot find "${config.fieldLabel}" input!`);
                    }
                }, 300);
            });
        });

        // Delete custom option
        delBtns.forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                const val = this.dataset.del;
                showDeleteConfirm(val, () => {
                    removeCustomOption(key, val);
                    showToast(`🗑️ Deleted: ${val}`);
                    buildSimplePicker(key);
                    setTimeout(() => showSimplePicker(key), 100);
                });
            });
        });

        // Add
        const addInput = picker.querySelector('.tm-add-input');
        const addBtn = picker.querySelector('.tm-add-btn');
        function addCustomOption() {
            const newOpt = addInput.value.trim();
            if (!newOpt) return;
            if (allOptions.includes(newOpt)) { showToast('⚠️ Already exists!'); return; }
            const customs = getCustomOptions(key);
            customs.push(newOpt);
            saveCustomOptions(key, customs);
            showToast(`✅ Added: ${newOpt}`);
            buildSimplePicker(key);
            setTimeout(() => showSimplePicker(key), 100);
        }
        addBtn.addEventListener('click', addCustomOption);
        addInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomOption(); } });

        simplePickers[key] = { picker, searchBox };
    }

    Object.keys(SIMPLE_CONFIGS).forEach(key => buildSimplePicker(key));

    // ═══════════════════════════════════════════════
    //  TWO-STEP PICKER (Sub Intent)
    // ═══════════════════════════════════════════════

    const subIntentPicker = document.createElement('div');
    subIntentPicker.className = 'tm-picker';
    subIntentPicker.id = 'tm-picker-subintent';
    document.body.appendChild(subIntentPicker);

    function renderHVAStep() {
        const hvaKeys = Object.keys(HVA_MAP);
        const customHVAs = getCustomOptions('hva_categories');
        const allHVAs = [...hvaKeys, ...customHVAs];

        let html = `<h3>📋 Offline Sub Intent — Step 1</h3>`;
        html += `<div class="tm-step-label">Step 1 of 2 — Select HVA Category</div>`;
        html += `<input type="text" class="tm-search" placeholder="🔍 Search HVA..." />`;

        hvaKeys.forEach(hva => {
            html += `<div class="tm-opt-row" data-search="${hva.toLowerCase()}">`;
            html += `<button class="tm-opt tm-hva-opt" data-hva="${hva}">📁 ${hva}</button>`;
            html += `</div>`;
        });

        if (customHVAs.length > 0) {
            html += `<div class="tm-custom-label">⭐ Custom HVA Categories</div>`;
            customHVAs.forEach(hva => {
                html += `<div class="tm-opt-row" data-search="${hva.toLowerCase()}">`;
                html += `<button class="tm-opt tm-opt-custom tm-hva-opt" data-hva="${hva}">⭐📁 ${hva}</button>`;
                html += `<button class="tm-del-btn tm-del-hva" data-del="${hva}" title="Delete HVA">✕</button>`;
                html += `</div>`;
            });
        }

        html += `<div class="tm-add-section"><div class="tm-add-label">➕ Add Custom HVA</div>`;
        html += `<div class="tm-add-row"><input type="text" class="tm-add-input tm-add-hva" placeholder="Type new HVA..." />`;
        html += `<button class="tm-add-btn tm-add-hva-btn">ADD</button></div></div>`;
        html += `<button class="tm-cancel">✖ Cancel</button>`;
        subIntentPicker.innerHTML = html;

        const searchBox = subIntentPicker.querySelector('.tm-search');
        const optRows = subIntentPicker.querySelectorAll('.tm-opt-row');
        const hvaButtons = subIntentPicker.querySelectorAll('.tm-hva-opt');
        const delHvaBtns = subIntentPicker.querySelectorAll('.tm-del-hva');

        searchBox.addEventListener('input', function () {
            const q = this.value.toLowerCase();
            optRows.forEach(row => row.classList.toggle('tm-hide', !row.dataset.search.includes(q)));
        });

        subIntentPicker.querySelector('.tm-cancel').addEventListener('click', hideAllPickers);

        hvaButtons.forEach(btn => {
            btn.addEventListener('click', function () { renderSubIntentStep(this.dataset.hva); });
        });

        // Delete HVA
        delHvaBtns.forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                const hva = this.dataset.del;
                showDeleteConfirm(hva, () => {
                    removeCustomOption('hva_categories', hva);
                    delete HVA_MAP[hva];
                    // Also remove sub-intents for this HVA
                    localStorage.removeItem('tm_custom_si_' + hva);
                    showToast(`🗑️ Deleted HVA: ${hva}`);
                    renderHVAStep();
                });
            });
        });

        // Add HVA
        const addHvaInput = subIntentPicker.querySelector('.tm-add-hva');
        const addHvaBtn = subIntentPicker.querySelector('.tm-add-hva-btn');
        function addCustomHVA() {
            const newHVA = addHvaInput.value.trim();
            if (!newHVA) return;
            if (allHVAs.includes(newHVA)) { showToast('⚠️ Already exists!'); return; }
            const customs = getCustomOptions('hva_categories');
            customs.push(newHVA);
            saveCustomOptions('hva_categories', customs);
            if (!HVA_MAP[newHVA]) HVA_MAP[newHVA] = [];
            showToast(`✅ Added HVA: ${newHVA}`);
            renderHVAStep();
        }
        addHvaBtn.addEventListener('click', addCustomHVA);
        addHvaInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomHVA(); } });

        setTimeout(() => searchBox.focus(), 100);
    }

    function renderSubIntentStep(hva) {
        const builtIn = HVA_MAP[hva] || [];
        const custom = getCustomOptions('si_' + hva);
        const all = [...builtIn, ...custom];

        let html = `<h3>📋 Offline Sub Intent — Step 2</h3>`;
        html += `<div class="tm-step-label">Step 2 of 2 — Select Sub Intent</div>`;
        html += `<div class="tm-hva-badge">📁 ${hva}</div>`;
        html += `<input type="text" class="tm-search" placeholder="🔍 Search sub-intents..." />`;

        builtIn.forEach(si => {
            html += `<div class="tm-opt-row" data-search="${si.toLowerCase()}">`;
            html += `<button class="tm-opt tm-si-opt" data-val="${si}">${si}</button>`;
            html += `</div>`;
        });

        if (custom.length > 0) {
            html += `<div class="tm-custom-label">⭐ Custom Sub Intents</div>`;
            custom.forEach(si => {
                html += `<div class="tm-opt-row" data-search="${si.toLowerCase()}">`;
                html += `<button class="tm-opt tm-opt-custom tm-si-opt" data-val="${si}">⭐ ${si}</button>`;
                html += `<button class="tm-del-btn tm-del-si" data-del="${si}" title="Delete sub-intent">✕</button>`;
                html += `</div>`;
            });
        }

        html += `<div class="tm-add-section"><div class="tm-add-label">➕ Add Custom Sub Intent for "${hva}"</div>`;
        html += `<div class="tm-add-row"><input type="text" class="tm-add-input tm-add-si" placeholder="Type new sub-intent..." />`;
        html += `<button class="tm-add-btn tm-add-si-btn">ADD</button></div></div>`;
        html += `<button class="tm-back">⬅ Back to HVA List</button>`;
        html += `<button class="tm-cancel">✖ Cancel</button>`;
        subIntentPicker.innerHTML = html;

        const searchBox = subIntentPicker.querySelector('.tm-search');
        const optRows = subIntentPicker.querySelectorAll('.tm-opt-row');
        const siButtons = subIntentPicker.querySelectorAll('.tm-si-opt');
        const delSiBtns = subIntentPicker.querySelectorAll('.tm-del-si');

        searchBox.addEventListener('input', function () {
            const q = this.value.toLowerCase();
            optRows.forEach(row => row.classList.toggle('tm-hide', !row.dataset.search.includes(q)));
        });

        subIntentPicker.querySelector('.tm-back').addEventListener('click', renderHVAStep);
        subIntentPicker.querySelector('.tm-cancel').addEventListener('click', hideAllPickers);

        // Select sub-intent → fill field
        siButtons.forEach(btn => {
            btn.addEventListener('click', function () {
                const val = this.dataset.val;
                console.log('[TM] Sub-intent selected:', val);
                hideAllPickers();
                setTimeout(() => {
                    const field = findSubIntentField();
                    if (field) {
                        smartFill(field, val);
                        showToast(`✅ Sub Intent: ${val}`);
                    } else {
                        alert('❌ Cannot find "Accurate Offline Sub Intent" field!');
                    }
                }, 500);
            });
        });

        // Delete sub-intent
        delSiBtns.forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                const val = this.dataset.del;
                showDeleteConfirm(val, () => {
                    removeCustomOption('si_' + hva, val);
                    showToast(`🗑️ Deleted: ${val}`);
                    renderSubIntentStep(hva);
                });
            });
        });

        // Add sub-intent
        const addSiInput = subIntentPicker.querySelector('.tm-add-si');
        const addSiBtn = subIntentPicker.querySelector('.tm-add-si-btn');
        function addCustomSI() {
            const newSI = addSiInput.value.trim();
            if (!newSI) return;
            if (all.includes(newSI)) { showToast('⚠️ Already exists!'); return; }
            const customs = getCustomOptions('si_' + hva);
            customs.push(newSI);
            saveCustomOptions('si_' + hva, customs);
            showToast(`✅ Added: ${newSI}`);
            renderSubIntentStep(hva);
        }
        addSiBtn.addEventListener('click', addCustomSI);
        addSiInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSI(); } });

        setTimeout(() => searchBox.focus(), 100);
    }

    function showSubIntentPicker() {
        overlay.style.display = 'block';
        subIntentPicker.style.display = 'block';
        renderHVAStep();
    }

    // ═══════════════════════════════════════════════
    //  FIND SUB-INTENT FIELD
    // ═══════════════════════════════════════════════

    function findSubIntentField() {
        console.log('[TM] Searching for sub-intent field...');

        let input = document.querySelector('input[placeholder="Enter correct offline sub intent..."]');
        if (input) { console.log('[TM] ✅ Found by exact placeholder'); return input; }

        input = document.querySelector('input[placeholder*="offline sub intent"]');
        if (input) { console.log('[TM] ✅ Found by partial placeholder'); return input; }

        input = document.querySelector('input[placeholder*="correct offline"]');
        if (input) { console.log('[TM] ✅ Found by "correct offline"'); return input; }

        input = document.querySelector('[id="formField:r4r:"]');
        if (input) { console.log('[TM] ✅ Found by ID r4r'); return input; }

        input = document.querySelector('input[id*="r4r"]');
        if (input) { console.log('[TM] ✅ Found by partial r4r'); return input; }

        input = document.querySelector('[id="formField:r5g:"]');
        if (input) { console.log('[TM] ✅ Found by ID r5g'); return input; }

        input = document.querySelector('input[id*="r5g"]');
        if (input) { console.log('[TM] ✅ Found by partial r5g'); return input; }

        const labels = document.querySelectorAll('label, span, p, div, h3, h4, h5, h6');
        for (const el of labels) {
            const text = el.textContent.trim();
            if (text === 'Accurate Offline Sub Intent' || text === 'Accurate Offline Sub Intent *') {
                let sibling = el.nextElementSibling;
                while (sibling) {
                    const inp = sibling.tagName === 'INPUT' ? sibling : sibling.querySelector('input');
                    if (inp) { console.log('[TM] ✅ Found via label sibling'); return inp; }
                    sibling = sibling.nextElementSibling;
                }
                let parent = el.parentElement;
                for (let i = 0; i < 6; i++) {
                    if (!parent) break;
                    const inputs = parent.querySelectorAll('input');
                    for (const inp of inputs) {
                        if (inp.placeholder && inp.placeholder.toLowerCase().includes('offline')) {
                            console.log('[TM] ✅ Found via label parent'); return inp;
                        }
                    }
                    if (inputs.length === 1) { console.log('[TM] ✅ Found single input in parent'); return inputs[0]; }
                    parent = parent.parentElement;
                }
            }
        }

        const allInputs = document.querySelectorAll('input[type="text"], input:not([type])');
        for (const inp of allInputs) {
            const ph = (inp.placeholder || '').toLowerCase();
            if (ph.includes('offline') || ph.includes('sub intent')) {
                console.log('[TM] ✅ Found by scanning all inputs'); return inp;
            }
        }

        for (const inp of allInputs) {
            let parent = inp.parentElement;
            for (let i = 0; i < 5; i++) {
                if (!parent) break;
                const t = parent.textContent;
                if (t.includes('Accurate Offline Sub Intent') && !t.includes('Validation')) {
                    const rect = parent.getBoundingClientRect();
                    if (rect.height < 150) { console.log('[TM] ✅ Found by proximity'); return inp; }
                }
                parent = parent.parentElement;
            }
        }

        console.error('[TM] ❌ Could not find sub-intent field');
        return null;
    }

    // ═══════════════════════════════════════════════
    //  SMART FILL
    // ═══════════════════════════════════════════════

    function smartFill(input, value) {
        console.log('[TM] Filling:', input.tagName, 'id:', input.id, 'with:', value);

        input.focus();
        input.click();
        input.dispatchEvent(new Event('focus', { bubbles: true }));

        setTimeout(() => {
            try {
                const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                s.call(input, '');
            } catch(e) { input.value = ''; }
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));

            setTimeout(() => {
                try {
                    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                    s.call(input, value);
                } catch(e) { input.value = value; }

                input.setAttribute('value', value);
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
                input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', keyCode: 65, bubbles: true }));
                input.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', keyCode: 65, bubbles: true }));

                setTimeout(() => {
                    input.dispatchEvent(new Event('blur', { bubbles: true }));
                    console.log('[TM] ✅ Fill complete:', input.value);
                }, 200);
            }, 100);
        }, 100);
    }

    function findFieldByConfig(config) {
        let input = document.querySelector(`input[placeholder*="${config.fieldPlaceholder}"]`);
        if (input) return input;
        const allElements = document.querySelectorAll('label, span, p, div, h3, h4, h5');
        for (const el of allElements) {
            const text = el.textContent.trim();
            if (text === config.fieldLabel || text === config.fieldLabel + ' *') {
                let parent = el.parentElement;
                for (let i = 0; i < 5; i++) {
                    if (!parent) break;
                    const inp = parent.querySelector('input');
                    if (inp) return inp;
                    parent = parent.parentElement;
                }
            }
        }
        return null;
    }

    // ═══════════════════════════════════════════════
    //  SHOW / HIDE
    // ═══════════════════════════════════════════════

    function showSimplePicker(key) {
        const { picker, searchBox } = simplePickers[key];
        overlay.style.display = 'block';
        picker.style.display = 'block';
        searchBox.value = '';
        picker.querySelectorAll('.tm-opt-row').forEach(r => r.classList.remove('tm-hide'));
        setTimeout(() => searchBox.focus(), 100);
    }

    function hideAllPickers() {
        overlay.style.display = 'none';
        Object.values(simplePickers).forEach(({ picker }) => { picker.style.display = 'none'; });
        subIntentPicker.style.display = 'none';
    }

    function showToast(msg) {
        const t = document.createElement('div');
        t.textContent = msg;
        t.style.cssText = `
            position:fixed; bottom:60px; right:15px;
            background:#1d8102; color:#fff; padding:10px 20px;
            border-radius:8px; font-size:13px; z-index:100002;
            box-shadow:0 4px 12px rgba(0,0,0,0.3); font-family:Arial;
        `;
        document.body.appendChild(t);
        setTimeout(() => {
            t.style.opacity = '0'; t.style.transition = 'opacity 0.3s';
            setTimeout(() => t.remove(), 300);
        }, 2500);
    }

    // ═══════════════════════════════════════════════
    //  CLICK DETECTION
    // ═══════════════════════════════════════════════

    function getRadioElement(radioId) {
        return document.getElementById(radioId) || document.querySelector('[id="' + radioId + '"]');
    }

    const ALL_RADIO_CONFIGS = [
        ...Object.keys(SIMPLE_CONFIGS).map(key => ({ key, radioId: SIMPLE_CONFIGS[key].radioId, type: 'simple' })),
        { key: 'subIntent', radioId: SUB_INTENT_RADIO_ID, type: 'twostep' }
    ];

    document.addEventListener('click', function (e) {
        if (overlay.contains(e.target) || badge.contains(e.target)) return;
        if (subIntentPicker.contains(e.target)) return;
        if (e.target.closest('.tm-confirm-overlay')) return;
        for (const { picker } of Object.values(simplePickers)) {
            if (picker.contains(e.target)) return;
        }

        const clickedEl = e.target;

        ALL_RADIO_CONFIGS.forEach(config => {
            const radioEl = getRadioElement(config.radioId);
            if (!radioEl) return;

            let el = clickedEl;
            for (let i = 0; i < 5; i++) {
                if (!el) break;
                const text = el.textContent.trim();
                const hasNoText = (text === 'No');
                const hasRadio = el.contains(radioEl) || el.querySelector?.('[id="' + config.radioId + '"]');

                if (hasNoText && hasRadio) {
                    console.log(`[TM] ✅ "No" clicked for ${config.key}`);
                    badge.textContent = `🟢 ${config.key}: "No"!`;
                    badge.style.background = '#1d8102';
                    setTimeout(() => { badge.style.background = '#0073bb'; badge.textContent = '🟢 TM v10 Active'; }, 3000);

                    setTimeout(() => {
                        if (config.type === 'simple') showSimplePicker(config.key);
                        else showSubIntentPicker();
                    }, 500);
                    return;
                }
                el = el.parentElement;
            }
        });
    }, true);

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'L') { e.preventDefault(); showSimplePicker('llmIntent'); }
        if (e.ctrlKey && e.shiftKey && e.key === 'K') { e.preventDefault(); showSimplePicker('llmWorkflow'); }
        if (e.ctrlKey && e.shiftKey && e.key === 'J') { e.preventDefault(); showSubIntentPicker(); }
    });

    console.log('[TM] 🚀 Script v10.0 loaded — Add + Delete custom options');

})();