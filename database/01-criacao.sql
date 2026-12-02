--
-- PostgreSQL database dump
--

\restrict aySlWftBCsZSLdgsBrheVvLcLn4VlZhGCC5q5kpZRpLgHpkpkCbYBzVzcTZueKG

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: addresses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.addresses (
    id integer NOT NULL,
    "identifierName" character varying NOT NULL,
    "residenceType" character varying NOT NULL,
    "streetType" character varying NOT NULL,
    street character varying NOT NULL,
    number character varying NOT NULL,
    complement character varying,
    neighborhood character varying NOT NULL,
    "zipCode" character varying NOT NULL,
    city character varying NOT NULL,
    state character varying(2) NOT NULL,
    country character varying NOT NULL,
    notes character varying,
    "customerId" integer
);


--
-- Name: addresses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.addresses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: addresses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.addresses_id_seq OWNED BY public.addresses.id;


--
-- Name: authors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.authors (
    id integer NOT NULL,
    name character varying NOT NULL
);


--
-- Name: authors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.authors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: authors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.authors_id_seq OWNED BY public.authors.id;


--
-- Name: book_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.book_categories (
    "booksId" integer NOT NULL,
    "categoriesId" integer NOT NULL
);


--
-- Name: book_status_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.book_status_categories (
    id integer NOT NULL,
    name character varying NOT NULL,
    type character varying NOT NULL
);


--
-- Name: book_status_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.book_status_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: book_status_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.book_status_categories_id_seq OWNED BY public.book_status_categories.id;


--
-- Name: book_status_changes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.book_status_changes (
    id integer NOT NULL,
    action character varying NOT NULL,
    justification text NOT NULL,
    automatic boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "bookId" integer,
    "categoryId" integer
);


--
-- Name: book_status_changes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.book_status_changes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: book_status_changes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.book_status_changes_id_seq OWNED BY public.book_status_changes.id;


--
-- Name: books; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.books (
    id integer NOT NULL,
    title character varying NOT NULL,
    year integer NOT NULL,
    edition character varying NOT NULL,
    isbn character varying NOT NULL,
    "pageCount" integer NOT NULL,
    synopsis text NOT NULL,
    dimensions jsonb NOT NULL,
    barcode character varying NOT NULL,
    "mainCategory" character varying,
    price numeric(10,2),
    "manualPrice" numeric(10,2),
    "priceAuthorizedBy" character varying,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "authorId" integer,
    "publisherId" integer,
    "pricingGroupId" integer
);


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cart_items (
    id integer NOT NULL,
    "customerId" integer NOT NULL,
    "bookId" integer NOT NULL,
    quantity integer NOT NULL,
    status character varying DEFAULT 'ACTIVE'::character varying NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: cart_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cart_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cart_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cart_items_id_seq OWNED BY public.cart_items.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    name character varying NOT NULL
);


--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chat_messages (
    id integer NOT NULL,
    "sessionId" character varying(64) NOT NULL,
    question text NOT NULL,
    answer text NOT NULL,
    "recommendedBookIds" jsonb DEFAULT '[]'::jsonb NOT NULL,
    model character varying NOT NULL,
    "trainingRunId" integer,
    feedback character varying,
    "feedbackAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "customerId" integer
);


--
-- Name: chat_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chat_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chat_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chat_messages_id_seq OWNED BY public.chat_messages.id;


--
-- Name: chatbot_training_runs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chatbot_training_runs (
    id integer NOT NULL,
    status character varying NOT NULL,
    trigger character varying NOT NULL,
    "baseModel" character varying NOT NULL,
    "jobName" character varying,
    "jobUrl" character varying,
    "datasetPath" character varying,
    "tunedModel" character varying,
    metrics jsonb,
    "dataCutoff" timestamp with time zone NOT NULL,
    "ordersUsed" integer NOT NULL,
    "feedbackUsed" integer NOT NULL,
    "trainingExamples" integer NOT NULL,
    "validationExamples" integer NOT NULL,
    "salesExamples" integer NOT NULL,
    "feedbackExamples" integer NOT NULL,
    "catalogExamples" integer NOT NULL,
    "guardrailExamples" integer DEFAULT 0 NOT NULL,
    "promptVersion" integer DEFAULT 1 NOT NULL,
    error text,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "finishedAt" timestamp with time zone
);


--
-- Name: chatbot_training_runs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chatbot_training_runs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chatbot_training_runs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chatbot_training_runs_id_seq OWNED BY public.chatbot_training_runs.id;


--
-- Name: coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coupons (
    id integer NOT NULL,
    code character varying NOT NULL,
    type character varying NOT NULL,
    value numeric(10,2) NOT NULL,
    "isUsed" boolean DEFAULT false NOT NULL,
    "expirationDate" date,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "customerId" integer
);


--
-- Name: coupons_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.coupons_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: coupons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.coupons_id_seq OWNED BY public.coupons.id;


--
-- Name: credit_cards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.credit_cards (
    id integer NOT NULL,
    token character varying NOT NULL,
    "lastFourDigits" character varying(4) NOT NULL,
    brand character varying NOT NULL,
    "holderName" character varying NOT NULL,
    "expirationMonth" character varying(2) NOT NULL,
    "expirationYear" character varying(4) NOT NULL,
    "isPreferred" boolean DEFAULT false NOT NULL,
    "customerId" integer
);


--
-- Name: credit_cards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.credit_cards_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: credit_cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.credit_cards_id_seq OWNED BY public.credit_cards.id;


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id integer NOT NULL,
    name character varying NOT NULL,
    email character varying NOT NULL,
    cpf character varying NOT NULL,
    gender character varying,
    "birthDate" timestamp without time zone,
    "passwordHash" character varying NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL
);


--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.customers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: exchange_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exchange_requests (
    id integer NOT NULL,
    status character varying DEFAULT 'IN_EXCHANGE'::character varying NOT NULL,
    "wholeOrder" boolean DEFAULT false NOT NULL,
    items jsonb NOT NULL,
    value numeric(10,2) NOT NULL,
    reason character varying,
    "returnToStock" boolean,
    "generatedCouponCode" character varying,
    "orderId" integer NOT NULL,
    "customerId" integer NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: exchange_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exchange_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exchange_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exchange_requests_id_seq OWNED BY public.exchange_requests.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    message character varying NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "customerId" integer NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    status character varying DEFAULT 'PROCESSING'::character varying NOT NULL,
    "statusReason" character varying,
    subtotal numeric(10,2) NOT NULL,
    freight numeric(10,2) NOT NULL,
    total numeric(10,2) NOT NULL,
    items jsonb NOT NULL,
    "deliveryAddress" jsonb NOT NULL,
    payments jsonb NOT NULL,
    "generatedCouponCode" character varying,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "customerId" integer
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: phones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.phones (
    id integer NOT NULL,
    type character varying NOT NULL,
    "areaCode" character varying(3) NOT NULL,
    number character varying NOT NULL,
    "customerId" integer
);


--
-- Name: phones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.phones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: phones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.phones_id_seq OWNED BY public.phones.id;


--
-- Name: pricing_groups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pricing_groups (
    id integer NOT NULL,
    name character varying NOT NULL,
    "marginPercent" numeric(5,2) NOT NULL
);


--
-- Name: pricing_groups_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pricing_groups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pricing_groups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pricing_groups_id_seq OWNED BY public.pricing_groups.id;


--
-- Name: publishers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.publishers (
    id integer NOT NULL,
    name character varying NOT NULL
);


--
-- Name: publishers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.publishers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: publishers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.publishers_id_seq OWNED BY public.publishers.id;


--
-- Name: settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.settings (
    key character varying NOT NULL,
    value character varying NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: stock; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock (
    "bookId" integer NOT NULL,
    title character varying NOT NULL,
    category character varying,
    quantity integer NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: stock_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_entries (
    id integer NOT NULL,
    "bookId" integer NOT NULL,
    quantity integer NOT NULL,
    "costValue" numeric(10,2) NOT NULL,
    "entryDate" date NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "supplierId" integer
);


--
-- Name: stock_entries_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_entries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_entries_id_seq OWNED BY public.stock_entries.id;


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.suppliers (
    id integer NOT NULL,
    name character varying NOT NULL,
    email character varying
);


--
-- Name: suppliers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.suppliers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: suppliers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.suppliers_id_seq OWNED BY public.suppliers.id;


--
-- Name: transaction_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transaction_logs (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "user" character varying NOT NULL,
    operation character varying NOT NULL,
    entity character varying NOT NULL,
    "entityId" character varying,
    action character varying NOT NULL,
    data jsonb
);


--
-- Name: transaction_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.transaction_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: transaction_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.transaction_logs_id_seq OWNED BY public.transaction_logs.id;


--
-- Name: addresses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses ALTER COLUMN id SET DEFAULT nextval('public.addresses_id_seq'::regclass);


--
-- Name: authors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.authors ALTER COLUMN id SET DEFAULT nextval('public.authors_id_seq'::regclass);


--
-- Name: book_status_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_categories ALTER COLUMN id SET DEFAULT nextval('public.book_status_categories_id_seq'::regclass);


--
-- Name: book_status_changes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_changes ALTER COLUMN id SET DEFAULT nextval('public.book_status_changes_id_seq'::regclass);


--
-- Name: cart_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items ALTER COLUMN id SET DEFAULT nextval('public.cart_items_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: chat_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages ALTER COLUMN id SET DEFAULT nextval('public.chat_messages_id_seq'::regclass);


--
-- Name: chatbot_training_runs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chatbot_training_runs ALTER COLUMN id SET DEFAULT nextval('public.chatbot_training_runs_id_seq'::regclass);


--
-- Name: coupons id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons ALTER COLUMN id SET DEFAULT nextval('public.coupons_id_seq'::regclass);


--
-- Name: credit_cards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_cards ALTER COLUMN id SET DEFAULT nextval('public.credit_cards_id_seq'::regclass);


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: exchange_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exchange_requests ALTER COLUMN id SET DEFAULT nextval('public.exchange_requests_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: phones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.phones ALTER COLUMN id SET DEFAULT nextval('public.phones_id_seq'::regclass);


--
-- Name: pricing_groups id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pricing_groups ALTER COLUMN id SET DEFAULT nextval('public.pricing_groups_id_seq'::regclass);


--
-- Name: publishers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publishers ALTER COLUMN id SET DEFAULT nextval('public.publishers_id_seq'::regclass);


--
-- Name: stock_entries id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_entries ALTER COLUMN id SET DEFAULT nextval('public.stock_entries_id_seq'::regclass);


--
-- Name: suppliers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers ALTER COLUMN id SET DEFAULT nextval('public.suppliers_id_seq'::regclass);


--
-- Name: transaction_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transaction_logs ALTER COLUMN id SET DEFAULT nextval('public.transaction_logs_id_seq'::regclass);


--
-- Name: customers PK_133ec679a801fab5e070f73d3ea; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY (id);


--
-- Name: stock PK_1903b05e18dd2b31c45ca877f89; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock
    ADD CONSTRAINT "PK_1903b05e18dd2b31c45ca877f89" PRIMARY KEY ("bookId");


--
-- Name: categories PK_24dbc6126a28ff948da33e97d3b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY (id);


--
-- Name: pricing_groups PK_2d0f97a2375a6d12333649d38a2; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pricing_groups
    ADD CONSTRAINT "PK_2d0f97a2375a6d12333649d38a2" PRIMARY KEY (id);


--
-- Name: book_status_changes PK_2feef2b0de204ebcb650b035400; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_changes
    ADD CONSTRAINT "PK_2feef2b0de204ebcb650b035400" PRIMARY KEY (id);


--
-- Name: phones PK_30d7fc09a458d7a4d9471bda554; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.phones
    ADD CONSTRAINT "PK_30d7fc09a458d7a4d9471bda554" PRIMARY KEY (id);


--
-- Name: chat_messages PK_40c55ee0e571e268b0d3cd37d10; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "PK_40c55ee0e571e268b0d3cd37d10" PRIMARY KEY (id);


--
-- Name: notifications PK_6a72c3c0f683f6462415e653c3a; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY (id);


--
-- Name: cart_items PK_6fccf5ec03c172d27a28a82928b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "PK_6fccf5ec03c172d27a28a82928b" PRIMARY KEY (id);


--
-- Name: orders PK_710e2d4957aa5878dfe94e4ac2f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY (id);


--
-- Name: addresses PK_745d8f43d3af10ab8247465e450; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT "PK_745d8f43d3af10ab8247465e450" PRIMARY KEY (id);


--
-- Name: credit_cards PK_7749b596e358703bb3dd8b45b7c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_cards
    ADD CONSTRAINT "PK_7749b596e358703bb3dd8b45b7c" PRIMARY KEY (id);


--
-- Name: book_categories PK_7930b4961d43647f95ad191d32c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_categories
    ADD CONSTRAINT "PK_7930b4961d43647f95ad191d32c" PRIMARY KEY ("booksId", "categoriesId");


--
-- Name: publishers PK_9d73f23749dca512efc3ccbea6a; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publishers
    ADD CONSTRAINT "PK_9d73f23749dca512efc3ccbea6a" PRIMARY KEY (id);


--
-- Name: stock_entries PK_a1fd9172ea87dc2940230c57f48; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_entries
    ADD CONSTRAINT "PK_a1fd9172ea87dc2940230c57f48" PRIMARY KEY (id);


--
-- Name: suppliers PK_b70ac51766a9e3144f778cfe81e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT "PK_b70ac51766a9e3144f778cfe81e" PRIMARY KEY (id);


--
-- Name: exchange_requests PK_c511ce18339628b950f5b068d69; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exchange_requests
    ADD CONSTRAINT "PK_c511ce18339628b950f5b068d69" PRIMARY KEY (id);


--
-- Name: transaction_logs PK_c7605f13413f4b5d06e53f2349b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transaction_logs
    ADD CONSTRAINT "PK_c7605f13413f4b5d06e53f2349b" PRIMARY KEY (id);


--
-- Name: settings PK_c8639b7626fa94ba8265628f214; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT "PK_c8639b7626fa94ba8265628f214" PRIMARY KEY (key);


--
-- Name: chatbot_training_runs PK_cd32d51435cee9ed29ec9ed3628; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chatbot_training_runs
    ADD CONSTRAINT "PK_cd32d51435cee9ed29ec9ed3628" PRIMARY KEY (id);


--
-- Name: authors PK_d2ed02fabd9b52847ccb85e6b88; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.authors
    ADD CONSTRAINT "PK_d2ed02fabd9b52847ccb85e6b88" PRIMARY KEY (id);


--
-- Name: coupons PK_d7ea8864a0150183770f3e9a8cb; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT "PK_d7ea8864a0150183770f3e9a8cb" PRIMARY KEY (id);


--
-- Name: book_status_categories PK_e62b357c2c321a3dac78511cdbb; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_categories
    ADD CONSTRAINT "PK_e62b357c2c321a3dac78511cdbb" PRIMARY KEY (id);


--
-- Name: books PK_f3f2f25a099d24e12545b70b022; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT "PK_f3f2f25a099d24e12545b70b022" PRIMARY KEY (id);


--
-- Name: cart_items UQ_0ed10d5431fd8cc4881e3a2c666; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "UQ_0ed10d5431fd8cc4881e3a2c666" UNIQUE ("customerId", "bookId");


--
-- Name: publishers UQ_39082806f986a63cd7dcf1782a5; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publishers
    ADD CONSTRAINT "UQ_39082806f986a63cd7dcf1782a5" UNIQUE (name);


--
-- Name: customers UQ_413de651cfd9c576b99cec83fd3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT "UQ_413de651cfd9c576b99cec83fd3" UNIQUE (cpf);


--
-- Name: suppliers UQ_5b5720d9645cee7396595a16c93; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT "UQ_5b5720d9645cee7396595a16c93" UNIQUE (name);


--
-- Name: book_status_categories UQ_63f045191d9ecbcf7d21baed970; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_categories
    ADD CONSTRAINT "UQ_63f045191d9ecbcf7d21baed970" UNIQUE (name, type);


--
-- Name: authors UQ_6c64b3df09e6774438aeca7e0b0; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.authors
    ADD CONSTRAINT "UQ_6c64b3df09e6774438aeca7e0b0" UNIQUE (name);


--
-- Name: customers UQ_8536b8b85c06969f84f0c098b03; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT "UQ_8536b8b85c06969f84f0c098b03" UNIQUE (email);


--
-- Name: categories UQ_8b0be371d28245da6e4f4b61878; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT "UQ_8b0be371d28245da6e4f4b61878" UNIQUE (name);


--
-- Name: pricing_groups UQ_8d7d80c8cac3f1e07d2e6f71426; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pricing_groups
    ADD CONSTRAINT "UQ_8d7d80c8cac3f1e07d2e6f71426" UNIQUE (name);


--
-- Name: coupons UQ_e025109230e82925843f2a14c48; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT "UQ_e025109230e82925843f2a14c48" UNIQUE (code);


--
-- Name: IDX_78ea9e36c585bb76b40173cd3d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_78ea9e36c585bb76b40173cd3d" ON public.book_categories USING btree ("categoriesId");


--
-- Name: IDX_ac7a6cecec55e3d6e184da6008; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_ac7a6cecec55e3d6e184da6008" ON public.transaction_logs USING btree (entity, "entityId");


--
-- Name: IDX_d393576379411d6f5c321536f3; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_d393576379411d6f5c321536f3" ON public.book_categories USING btree ("booksId");


--
-- Name: IDX_e2e861336722a5dd1928665bae; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e2e861336722a5dd1928665bae" ON public.stock_entries USING btree ("bookId");


--
-- Name: stock_entries FK_14c5a9595338149aad72c490f78; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_entries
    ADD CONSTRAINT "FK_14c5a9595338149aad72c490f78" FOREIGN KEY ("supplierId") REFERENCES public.suppliers(id);


--
-- Name: exchange_requests FK_1d49971a97b59ba8b6367b5d473; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exchange_requests
    ADD CONSTRAINT "FK_1d49971a97b59ba8b6367b5d473" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: coupons FK_2b658e53818bb616c529dbde786; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT "FK_2b658e53818bb616c529dbde786" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: books FK_35e12ef9106db2a82b85b1ec049; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT "FK_35e12ef9106db2a82b85b1ec049" FOREIGN KEY ("pricingGroupId") REFERENCES public.pricing_groups(id);


--
-- Name: books FK_54f49efe2dd4d2850e736e9ab86; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT "FK_54f49efe2dd4d2850e736e9ab86" FOREIGN KEY ("authorId") REFERENCES public.authors(id);


--
-- Name: books FK_594ad92cc478a33e51fd0e31bf3; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT "FK_594ad92cc478a33e51fd0e31bf3" FOREIGN KEY ("publisherId") REFERENCES public.publishers(id);


--
-- Name: book_categories FK_78ea9e36c585bb76b40173cd3d0; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_categories
    ADD CONSTRAINT "FK_78ea9e36c585bb76b40173cd3d0" FOREIGN KEY ("categoriesId") REFERENCES public.categories(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: exchange_requests FK_979df3c1b2f54c0dba548e98970; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exchange_requests
    ADD CONSTRAINT "FK_979df3c1b2f54c0dba548e98970" FOREIGN KEY ("orderId") REFERENCES public.orders(id);


--
-- Name: phones FK_a707b06b5e996549fe99bee3b1b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.phones
    ADD CONSTRAINT "FK_a707b06b5e996549fe99bee3b1b" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: book_status_changes FK_acc2690d9f90ba5bf2178e30100; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_changes
    ADD CONSTRAINT "FK_acc2690d9f90ba5bf2178e30100" FOREIGN KEY ("categoryId") REFERENCES public.book_status_categories(id);


--
-- Name: addresses FK_b5976584943ec93aa5394a55320; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT "FK_b5976584943ec93aa5394a55320" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: chat_messages FK_b6c89ca0d711df702577679bbd8; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "FK_b6c89ca0d711df702577679bbd8" FOREIGN KEY ("customerId") REFERENCES public.customers(id) ON DELETE CASCADE;


--
-- Name: notifications FK_c0c710fa8182fe57bf0fd9d6104; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "FK_c0c710fa8182fe57bf0fd9d6104" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: book_categories FK_d393576379411d6f5c321536f36; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_categories
    ADD CONSTRAINT "FK_d393576379411d6f5c321536f36" FOREIGN KEY ("booksId") REFERENCES public.books(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: credit_cards FK_e27c4b7cc81fd4ff26ffa7e55ec; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_cards
    ADD CONSTRAINT "FK_e27c4b7cc81fd4ff26ffa7e55ec" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: orders FK_e5de51ca888d8b1f5ac25799dd1; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_e5de51ca888d8b1f5ac25799dd1" FOREIGN KEY ("customerId") REFERENCES public.customers(id);


--
-- Name: book_status_changes FK_e6562d32d79a9eda5e982d9ef02; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.book_status_changes
    ADD CONSTRAINT "FK_e6562d32d79a9eda5e982d9ef02" FOREIGN KEY ("bookId") REFERENCES public.books(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict aySlWftBCsZSLdgsBrheVvLcLn4VlZhGCC5q5kpZRpLgHpkpkCbYBzVzcTZueKG

