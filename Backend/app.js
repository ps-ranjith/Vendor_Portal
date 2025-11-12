const express = require('express');
const axios = require('axios');
const xml2js = require('xml2js');
const bodyParser = require('body-parser');
const cors = require('cors');
const session = require('express-session');

const app = express();

// --- Middleware ---
app.use(cors({
  origin: 'http://localhost:4200', // Your Angular frontend
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(bodyParser.json());

// Session config
app.use(session({
  secret: 'your_secure_random_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  }
}));

// Debug session logging
app.use((req, res, next) => {
  console.log('Session ID:', req.sessionID);
  console.log('Session Data:', req.session);
  console.log('Vendor ID in session:', req.session?.vendorId || 'Not set');
  next();
});

// --- SAP Vendor Login Config ---
const sapVendorLoginUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_portal_sd?sap-client=100';
const sapProfileUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_profile_sd?sap-client=100';
const sapRfqUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_request_qutn_sd?sap-client=100';
const sapPurchaseUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_purchase_sd?sap-client=100';
const sapGoodsRespUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_goods_resp_sd?sap-client=100';
const sapInvoiceUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_invoice_sd?sap-client=100';
const sapInvoiceFormUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_invoice_form_sd?sap-client=100';
const sapPaymentAgingUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendor_payment_aging_sd?sap-client=100';
const sapCreditDebitMemoUrl = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zpsr_vendr_creditdebit_memo_sd?sap-client=100';
// SAP Credentials
const sapUsername = 'k901698';
const sapPassword = 'Ranjith@2004';

// --- Vendor Login Function ---
const loginVendorSAP = async (vendorId, password) => {
  console.log('Starting SAP vendor login for:', vendorId);

  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_LOGIN_FM>
          <VENDOR_ID>${vendorId}</VENDOR_ID>
          <VENDOR_PWD>${password}</VENDOR_PWD>
        </urn:ZPSR_VENDOR_LOGIN_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_LOGIN_FM',
  };

  try {
    const response = await axios.post(sapVendorLoginUrl, soapRequest, {
      auth: { username: sapUsername, password: sapPassword },
      headers,
      timeout: 30000
    });

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const result = parsed.Envelope.Body.ZPSR_VENDOR_LOGIN_FMResponse;

    return {
      type: result.AUTH_FLAG,
      message: result.AUTH_MSG,
    };
  } catch (error) {
    console.error('SAP Vendor Login Error:', error.message);
    console.error('Response:', error.response?.data || 'No response');
    throw error;
  }
};

// --- Login Route ---

app.post('/login', async (req, res) => {
  const { VENDOR_ID, VENDOR_PWD } = req.body;
  console.log('Login Request:', VENDOR_ID);

  if (!VENDOR_ID || !VENDOR_PWD) {
    return res.status(400).json({ status: 'F', message: 'VENDOR_ID and VENDOR_PWD are required.' });
  }

  try {
    const result = await loginVendorSAP(VENDOR_ID, VENDOR_PWD);

    if (result.type === 'Y') {
      req.session.vendorId = VENDOR_ID;
      console.log('Vendor session set for:', VENDOR_ID);
    }

    return res.status(200).json({
      status: result.type,
      message: result.message
    });
  } catch (err) {
    if (err.code === 'ECONNREFUSED') {
      return res.status(500).json({ status: 'F', message: 'SAP server unreachable.' });
    } else if (err.response?.status === 401) {
      return res.status(401).json({ status: 'F', message: 'Invalid SAP credentials.' });
    } else {
      return res.status(500).json({ status: 'F', message: 'Vendor login failed due to internal error.' });
    }
  }
});

// --- Vendor Profile API ---

app.get('/vendorProfile', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Vendor Profile Request for Session Vendor ID:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  // SOAP XML Request Body
  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_PROFILE_FM>
          <VENDOR_ID>${vendorId}</VENDOR_ID>
        </urn:ZPSR_VENDOR_PROFILE_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_PROFILE_FM',
  };

  try {
    const response = await axios.post(
      sapProfileUrl,
      soapRequest,
      {
        auth: {
          username: sapUsername,
          password: sapPassword
        },
        headers,
        timeout: 30000
      }
    );

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const responseData = soapBody.ZPSR_VENDOR_PROFILE_FMResponse;

    const profile = responseData.VENDOR_PROFILE;
    const message = responseData.VENDOR_MESSAGE;

    return res.status(200).json({
      status: 'S',
      message,
      data: profile
    });

  } catch (error) {
    console.error('Vendor Profile Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor profile.',
      error: error.message
    });
  }
});

// --- Get Vendor RFQ Data API ---
app.get('/vendorRfq', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Vendor RFQ Request for:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_REQUEST_QUTN_FM>
          <VENDOR_ID>${vendorId}</VENDOR_ID>
        </urn:ZPSR_VENDOR_REQUEST_QUTN_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_REQUEST_QUTN_FM',
  };

  try {
    const response = await axios.post(sapRfqUrl, soapRequest, {
      auth: {
        username: sapUsername,
        password: sapPassword
      },
      headers,
      timeout: 30000
    });

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const result = soapBody.ZPSR_VENDOR_REQUEST_QUTN_FMResponse;

    return res.status(200).json({
      status: 'S',
      message: result.VENDOR_MESSAGE,
      data: result.VENDOR_RFQ_DATA?.item || []
    });

  } catch (error) {
    console.error('RFQ Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor RFQ data.',
      error: error.message
    });
  }
});

// --- Get Vendor Purchase Order Data ---
app.get('/vendorPurchaseOrders', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Vendor PO Request for:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_PURCHASE_FM>
          <VENDOR_ID>${vendorId}</VENDOR_ID>
        </urn:ZPSR_VENDOR_PURCHASE_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_PURCHASE_FM',
  };

  try {
    const response = await axios.post(sapPurchaseUrl, soapRequest, {
      auth: {
        username: sapUsername,
        password: sapPassword
      },
      headers,
      timeout: 30000
    });

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const result = soapBody.ZPSR_VENDOR_PURCHASE_FMResponse;

    return res.status(200).json({
      status: 'S',
      message: result.VENDOR_MESSAGE,
      data: result.VENDOR_PURCHASE_DATA?.item || []
    });

  } catch (error) {
    console.error('Vendor PO Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor purchase order data.',
      error: error.message
    });
  }
});

// --- Get Vendor Goods Receipt Response Data ---
app.get('/vendorGoodsReceipt', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Vendor GR Request for:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_GOODS_RESP_FM>
          <VENDOR_ID>${vendorId}</VENDOR_ID>
        </urn:ZPSR_VENDOR_GOODS_RESP_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_GOODS_RESP_FM',
  };

  try {
    const response = await axios.post(sapGoodsRespUrl, soapRequest, {
      auth: {
        username: sapUsername,
        password: sapPassword
      },
      headers,
      timeout: 30000
    });

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const result = soapBody.ZPSR_VENDOR_GOODS_RESP_FMResponse;

    return res.status(200).json({
      status: 'S',
      message: result.VENDOR_MESSAGE,
      data: result.VENDOR_GOODS_RESP_DATA?.item || []
    });

  } catch (error) {
    console.error('Vendor GR Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor goods receipt data.',
      error: error.message
    });
  }
});

// --- Get Vendor Invoice Data API ---
app.get('/vendorInvoices', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Vendor Invoice Request for:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  // --- SOAP Request ---
  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_INVOICE_FM>
          <VENDOR_ID>${vendorId}</VENDOR_ID>
        </urn:ZPSR_VENDOR_INVOICE_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_INVOICE_FM',
  };

  try {
    const response = await axios.post(sapInvoiceUrl, soapRequest, {
      auth: {
        username: sapUsername,
        password: sapPassword
      },
      headers,
      timeout: 30000
    });

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const result = soapBody.ZPSR_VENDOR_INVOICE_FMResponse;

    return res.status(200).json({
      status: 'S',
      message: result.VENDOR_MESSAGE,
      data: result.VENDOR_INVOICE_DATA?.item || []
    });

  } catch (error) {
    console.error('Vendor Invoice Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor invoice data.',
      error: error.message
    });
  }
});

// --- Get Vendor Invoice Form Data API ---
app.post('/api/vendor/invoicePdf', async (req, res) => {
  console.log('Received request for vendor invoice PDF:', req.body);
  const { VENDOR_ID, VENDOR_BELNR } = req.body;

  if (!VENDOR_ID || !VENDOR_BELNR) {
    return res.status(400).json({ error: 'Missing VENDOR_ID or VENDOR_BELNR in request body' });
  }

  const soapRequest = `<?xml version="1.0" encoding="UTF-8"?>
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_INVOICE_FORM_FM>
          <VENDOR_ID>${VENDOR_ID}</VENDOR_ID>
          <VENDOR_BELNR>${VENDOR_BELNR}</VENDOR_BELNR>
        </urn:ZPSR_VENDOR_INVOICE_FORM_FM>
      </soapenv:Body>
    </soapenv:Envelope>`;

  try {
    const { data } = await axios.post(
      sapInvoiceFormUrl,
      soapRequest,
      {
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_INVOICE_FORM_FM',
        },
        auth: {
          username: sapUsername,
          password: sapPassword,
        },
      }
    );

    const parser = new xml2js.Parser({
      explicitArray: false,
      ignoreAttrs: true,
      tagNameProcessors: [xml2js.processors.stripPrefix],
    });

    const result = await parser.parseStringPromise(data);
    const responseBody = result?.Envelope?.Body?.ZPSR_VENDOR_INVOICE_FORM_FMResponse;

    if (!responseBody || !responseBody.VENDOR_INVOICE_FORM_DATA) {
      return res.status(500).json({
        error: 'PDF content not found in SAP response',
        rawResponse: data,
      });
    }

    const base64PDF = responseBody.VENDOR_INVOICE_FORM_DATA;
    const bufferPDF = Buffer.from(base64PDF, 'base64');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=vendor_invoice_${VENDOR_BELNR}.pdf`);
    res.send(bufferPDF);

  } catch (error) {
    console.error('SAP PDF Fetch Error:', error.message);
    return res.status(500).json({
      error: 'Failed to retrieve vendor invoice PDF',
      details: error.message,
      ...(error.response && { sapError: error.response.data }),
    });
  }
});

// --- Vendor Payment Aging API ---
app.get('/vendorPaymentAging', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Vendor Payment Aging Request for:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDOR_PAYMENT_AGING_FM>
          <LIFNR>${vendorId}</LIFNR>
        </urn:ZPSR_VENDOR_PAYMENT_AGING_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDOR_PAYMENT_AGING_FM',
  };

  try {
    const response = await axios.post(
      sapPaymentAgingUrl,
      soapRequest,
      {
        auth: {
          username: sapUsername,
          password: sapPassword
        },
        headers,
        timeout: 30000
      }
    );

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const result = soapBody.ZPSR_VENDOR_PAYMENT_AGING_FMResponse;

    return res.status(200).json({
      status: 'S',
      message: result.VENDOR_MESSAGE,
      data: result.VENDOR_PAYMENT_AGING_DATA?.item || []
    });

  } catch (error) {
    console.error('Vendor Payment Aging Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor payment aging data.',
      error: error.message,
      ...(error.response && { sapError: error.response.data })
    });
  }
});

// --- Vendor Credit/Debit Memo API ---
app.get('/vendorCreditDebitMemo', async (req, res) => {
  const vendorId = req.session.vendorId;

  console.log('Credit/Debit Memo Request for:', vendorId);

  if (!vendorId) {
    return res.status(401).json({
      status: 'F',
      message: 'Unauthorized. Please log in first.'
    });
  }

  const soapRequest = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZPSR_VENDR_CREDITDEBIT_MEMO_FM>
          <LIFNR>${vendorId}</LIFNR>
        </urn:ZPSR_VENDR_CREDITDEBIT_MEMO_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const headers = {
    'Content-Type': 'text/xml;charset=UTF-8',
    'SOAPAction': 'urn:sap-com:document:sap:rfc:functions:ZPSR_VENDR_CREDITDEBIT_MEMO_FM',
  };

  try {
    const response = await axios.post(
      sapCreditDebitMemoUrl,
      soapRequest,
      {
        auth: {
          username: sapUsername, 
          password: sapPassword
        },
        headers,
        timeout: 30000
      }
    );

    const parsed = await xml2js.parseStringPromise(response.data, {
      explicitArray: false,
      tagNameProcessors: [xml2js.processors.stripPrefix]
    });

    const soapBody = parsed.Envelope.Body;
    const result = soapBody.ZPSR_VENDR_CREDITDEBIT_MEMO_FMResponse;

    return res.status(200).json({
      status: 'S',
      message: result.VENDOR_MESSAGE,
      data: result.VENDOR_CREDIT_DEBIT_DATA?.item || []
    });

  } catch (error) {
    console.error('Vendor Credit/Debit Memo Fetch Error:', error.message);
    return res.status(500).json({
      status: 'F',
      message: 'Unable to fetch vendor credit/debit memo data.',
      error: error.message,
      raw: error.response?.data
    });
  }
});


// --- Logout server is in Navbar Component.ts ---

// --- Start Server ---
const PORT = 3000; // Use different port if customer login is on 3000
app.listen(PORT, () => {
  console.log(`Vendor backend server running at http://localhost:${PORT}`);
});
