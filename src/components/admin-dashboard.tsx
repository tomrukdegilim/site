"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type PageKey =
  | "dashboard"
  | "deposits"
  | "withdrawals"
  | "banking"
  | "companies"
  | "profile";

type BankingTab = "accounts" | "banks";

type Company = {
  id: number;
  name: string;
  minInvestment: string;
  maxInvestment: string;
  minWithdrawal: string;
  maxWithdrawal: string;
  active: boolean;
  depositActive: boolean;
  withdrawalActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type BankAccount = {
  id: number;
  holder: string;
  bank: string;
  bankCode: string;
  minAmount: string;
  maxAmount: string;
  iban: string;
  company: string;
  active: boolean;
  createdAt: string;
};

type AccountFormState = {
  holder: string;
  bank: string;
  bankCode: string;
  minAmount: string;
  maxAmount: string;
  iban: string;
  company: string;
  active: boolean;
};

type Bank = {
  id: number;
  name: string;
  code: string;
  method: string;
  listed: boolean;
  active: boolean;
};

type ProfileState = {
  fullName: string;
  email: string;
  username: string;
  twoFactor: boolean;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type TransactionFilters = {
  bank: string;
  iban: string;
  site: string;
  company: string;
  type: string;
  status: string;
  username: string;
  fullName: string;
  transactionId: string;
};

type FilterSelectOption = {
  label: string;
  value: string;
};

type LoginFormState = {
  email: string;
  password: string;
};

type AuthSessionUser = {
  email: string;
  displayName: string;
  username: string;
  role: string;
  canManageCompanies: boolean;
};

type AuthUserRecord = AuthSessionUser & {
  password: string;
};

const pages: { key: PageKey; label: string }[] = [
  { key: "dashboard", label: "Ana Sayfa" },
  { key: "deposits", label: "Yatirimlar" },
  { key: "withdrawals", label: "Cekim Islemleri" },
  { key: "banking", label: "Bankalar ve Hesaplar" },
  { key: "companies", label: "Sirketler" },
  { key: "profile", label: "Profil" },
];

const AUTH_USERS: AuthUserRecord[] = [
  {
    email: "sanchez@sanchezfast.com",
    password: "admin",
    displayName: "Sanchez",
      username: "sanchezfast",
      role: "Yonetici",
      canManageCompanies: true,
    },
    {
      email: "carlos@sanchezfast.com",
      password: "carlos",
      displayName: "Carlos",
      username: "carlos",
      role: "Uye",
      canManageCompanies: false,
  },
];

const companySeed: Company[] = [
  {
    id: 1,
    name: "FAST-1",
    minInvestment: "30.000",
    maxInvestment: "1.000.000",
    minWithdrawal: "1.000",
    maxWithdrawal: "1.000.000",
    active: true,
    depositActive: true,
    withdrawalActive: false,
    createdAt: "02.03.2026 20:54:38",
    updatedAt: "26.04.2026 12:22:36",
  },
];

function normalizeCompanies(input: Company[] | undefined): Company[] {
  const first = input?.[0];

  return [
    {
      id: 1,
      name: "FAST-1",
      minInvestment: first?.minInvestment ?? "30.000",
      maxInvestment: first?.maxInvestment ?? "1.000.000",
      minWithdrawal: first?.minWithdrawal ?? "1.000",
      maxWithdrawal: first?.maxWithdrawal ?? "1.000.000",
      active: first?.active ?? true,
      depositActive: first?.depositActive ?? true,
      withdrawalActive: first?.withdrawalActive ?? false,
      createdAt: first?.createdAt ?? "02.03.2026 20:54:38",
      updatedAt: first?.updatedAt ?? "26.04.2026 12:22:36",
    },
  ];
}

const accountSeed: BankAccount[] = [
  {
    id: 1,
    holder: "SanchezFast Finans",
    bank: "AKBANK",
    bankCode: "AKB",
    minAmount: "5.000",
    maxAmount: "250.000",
    iban: "TR12 0001 2000 0000 1234 5678 90",
    company: "FAST-1",
    active: true,
    createdAt: "26.04.2026 10:15",
  },
  {
    id: 2,
    holder: "SanchezFast Operasyon",
    bank: "GARANTI",
    bankCode: "GRT",
    minAmount: "10.000",
    maxAmount: "500.000",
    iban: "TR98 0006 2000 0000 4567 8912 34",
    company: "FAST-1",
    active: true,
    createdAt: "26.04.2026 11:42",
  },
];

const modalBankOptions = [
  { label: "AKBANK", code: "AKB" },
  { label: "QNB", code: "QNB" },
  { label: "ENPARA", code: "ENP" },
  { label: "ZIRAAT BANKASI", code: "ZRT" },
  { label: "IS BANKASI", code: "ISB" },
  { label: "GARANTI", code: "GRT" },
  { label: "YAPI KREDI", code: "YKB" },
  { label: "KUVEYTTURK", code: "KYT" },
  { label: "HALKBANK", code: "HLK" },
  { label: "VAKIFBANK", code: "VKB" },
  { label: "ODEABANK", code: "ODB" },
  { label: "TEB", code: "TEB" },
  { label: "ING BANK", code: "ING" },
  { label: "DENIZBANK", code: "DNZ" },
  { label: "ALBARAKA", code: "ALB" },
  { label: "TURKIYE FINANS", code: "TFK" },
  { label: "ANADOLU BANK", code: "AND" },
  { label: "FIBABANKA", code: "FIB" },
  { label: "SEKERBANK", code: "SKR" },
  { label: "HSBC", code: "HSB" },
  { label: "ICBC TURKEY", code: "ICB" },
  { label: "AKTIF BANK", code: "AKT" },
  { label: "BURGAN BANK", code: "BRG" },
  { label: "ON PLUS", code: "ONP" },
  { label: "TOM BANK", code: "TOM" },
  { label: "TURKLAND BANK", code: "TLB" },
  { label: "EMLAK KATILIM", code: "EMK" },
  { label: "VAKIF KATILIM", code: "VKT" },
  { label: "ZIRAAT KATILIM", code: "ZKT" },
  { label: "ANADOLUBANK FAST", code: "ANF" },
];

const bankSeed: Bank[] = [
  ...modalBankOptions.map((option, index) => ({
    id: index + 1,
    name: option.label,
    code: option.code,
    method: "FAST",
    listed: true,
    active: true,
  })),
  {
    id: modalBankOptions.length + 1,
    name: "FAST",
    code: "FST",
    method: "FAST",
    listed: true,
    active: true,
  },
];

function normalizeBanks(input: Bank[] | undefined): Bank[] {
  const savedByCode = new Map((input ?? []).map((bank) => [bank.code, bank]));

  return bankSeed.map((bank) => {
    const saved = savedByCode.get(bank.code);
    return saved
      ? { ...bank, method: "FAST", listed: saved.listed, active: saved.active }
      : bank;
  });
}

const depositRows = [
  {
    id: "YT-30291",
    type: "Havale",
    user: {
      fullName: "Kazim Sedef",
      username: "@62790318",
    },
    amount: "24.500,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "26.04.2026 12:10",
  },
  {
    id: "YT-30292",
    type: "FAST",
    user: {
      fullName: "Merve Dag",
      username: "@mervedag",
    },
    amount: "19.800,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "25.04.2026 12:42",
  },
  {
    id: "YT-30293",
    type: "Havale",
    user: {
      fullName: "Can Acar",
      username: "@canacar",
    },
    amount: "22.750,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "24.04.2026 15:18",
  },
  {
    id: "YT-30294",
    type: "FAST",
    user: {
      fullName: "Buket Erel",
      username: "@buketerel",
    },
    amount: "18.300,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "23.04.2026 11:27",
  },
  {
    id: "YT-30295",
    type: "Havale",
    user: {
      fullName: "Yunus Akca",
      username: "@ynsakca",
    },
    amount: "14.900,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "22.04.2026 16:44",
  },
  {
    id: "YT-30296",
    type: "FAST",
    user: {
      fullName: "Sena Kurt",
      username: "@senakurt",
    },
    amount: "16.200,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "21.04.2026 14:06",
  },
  {
    id: "YT-30297",
    type: "Havale",
    user: {
      fullName: "Omer Faruk Tas",
      username: "@omerftas",
    },
    amount: "23.000,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "20.04.2026 10:33",
  },
  {
    id: "YT-30298",
    type: "FAST",
    user: {
      fullName: "Ece Nur Yilmaz",
      username: "@ecenury",
    },
    amount: "21.750,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "19.04.2026 13:57",
  },
  {
    id: "YT-30299",
    type: "Havale",
    user: {
      fullName: "Mahir Aydemir",
      username: "@mahirayd",
    },
    amount: "13.400,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "18.04.2026 17:14",
  },
  {
    id: "YT-30300",
    type: "FAST",
    user: {
      fullName: "Damla Colak",
      username: "@damlacolak",
    },
    amount: "24.900,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "17.04.2026 11:26",
  },
  {
    id: "YT-30301",
    type: "Havale",
    user: {
      fullName: "Kadir Ekin",
      username: "@kadirekin",
    },
    amount: "17.000,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "16.04.2026 15:39",
  },
  {
    id: "YT-30302",
    type: "FAST",
    user: {
      fullName: "Busra Inan",
      username: "@busrainan",
    },
    amount: "20.500,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "15.04.2026 12:21",
  },
  {
    id: "YT-30303",
    type: "Havale",
    user: {
      fullName: "Kerem Ates",
      username: "@keremates",
    },
    amount: "15.800,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "14.04.2026 09:44",
  },
  {
    id: "YT-30304",
    type: "FAST",
    user: {
      fullName: "Derya Demir",
      username: "@deryademr",
    },
    amount: "24.000,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "13.04.2026 16:02",
  },
  {
    id: "YT-30305",
    type: "Havale",
    user: {
      fullName: "Tolga Sari",
      username: "@tolgasari",
    },
    amount: "12.700,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "12.04.2026 14:29",
  },
  {
    id: "YT-30306",
    type: "FAST",
    user: {
      fullName: "Nehir Ustun",
      username: "@nehirustun",
    },
    amount: "22.450,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "11.04.2026 10:58",
  },
  {
    id: "YT-30307",
    type: "Havale",
    user: {
      fullName: "Burcu Kizil",
      username: "@burcukzl",
    },
    amount: "11.300,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "10.04.2026 13:11",
  },
  {
    id: "YT-30308",
    type: "FAST",
    user: {
      fullName: "Huseyin Akin",
      username: "@huseyinakn",
    },
    amount: "24.900,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "09.04.2026 17:36",
  },
  {
    id: "YT-30309",
    type: "Havale",
    user: {
      fullName: "Irem Soylu",
      username: "@iremsoylu",
    },
    amount: "18.600,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "08.04.2026 11:43",
  },
  {
    id: "YT-30310",
    type: "FAST",
    user: {
      fullName: "Arda Kilic",
      username: "@ardaklc",
    },
    amount: "23.250,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "07.04.2026 15:07",
  },
  {
    id: "YT-30311",
    type: "Havale",
    user: {
      fullName: "Sibel Ozturk",
      username: "@sibelozturk",
    },
    amount: "9.900,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "06.04.2026 12:48",
  },
  {
    id: "YT-30312",
    type: "FAST",
    user: {
      fullName: "Batuhan Kose",
      username: "@batuhankse",
    },
    amount: "22.400,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "05.04.2026 18:20",
  },
  {
    id: "YT-30313",
    type: "Havale",
    user: {
      fullName: "Zeliha Er",
      username: "@zelihaer",
    },
    amount: "16.750,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "04.04.2026 10:14",
  },
  {
    id: "YT-30314",
    type: "FAST",
    user: {
      fullName: "Salih Mert",
      username: "@salihmert",
    },
    amount: "25.000,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "03.04.2026 16:41",
  },
  {
    id: "YT-30315",
    type: "Havale",
    user: {
      fullName: "Pelin Gunes",
      username: "@pelingns",
    },
    amount: "14.300,00 TL",
    status: "Onaylandi",
    rejectReason: "-",
    date: "02.04.2026 09:52",
  },
  {
    id: "YT-30316",
    type: "FAST",
    user: {
      fullName: "Ugur Karaman",
      username: "@ugurkaraman",
    },
    amount: "23.800,00 TL",
    status: "Beklemede",
    rejectReason: "-",
    date: "01.04.2026 14:25",
  },
  ];

const withdrawalRows = [
  {
    id: "CK-8104",
    type: "Havale",
    user: {
      fullName: "Semra Ates",
      username: "@Serko77",
    },
    bank: "ENPARA",
    iban: "TR62 0010 0000 1234 5678 9012 34",
    amount: "40.000 TL",
    action: "Bekliyor",
    rejectReason: "-",
    date: "26.04.2026 11:58",
  },
  {
    id: "CK-8105",
    type: "FAST",
    user: {
      fullName: "Burak Koc",
      username: "@burakkocx",
    },
    bank: "GARANTI",
    iban: "TR75 0006 4000 1234 4567 9876 21",
    amount: "120.000 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "25.04.2026 12:27",
  },
  {
    id: "CK-8106",
    type: "Havale",
    user: {
      fullName: "Ayse Nur Demir",
      username: "@aysedmr",
    },
    bank: "AKBANK",
    iban: "TR33 0004 6000 0000 1234 9876 55",
    amount: "68.500 TL",
    action: "Inceleniyor",
    rejectReason: "-",
    date: "24.04.2026 12:49",
  },
  {
    id: "CK-8107",
    type: "FAST",
    user: {
      fullName: "Emirhan Tunc",
      username: "@emrthn",
    },
    bank: "IS BANKASI",
    iban: "TR81 0006 4000 0000 6543 2198 11",
    amount: "94.000 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "23.04.2026 13:04",
  },
  {
    id: "CK-8108",
    type: "Havale",
    user: {
      fullName: "Melis Kaya",
      username: "@meliskaya",
    },
    bank: "AKBANK",
    iban: "TR24 0004 6000 0000 9876 4512 33",
    amount: "31.200 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "22.04.2026 10:16",
  },
  {
    id: "CK-8109",
    type: "FAST",
    user: {
      fullName: "Oguzhan Yildiz",
      username: "@oguzhnyldz",
    },
    bank: "QNB",
    iban: "TR66 0011 1000 0000 2211 4598 70",
    amount: "57.000 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "21.04.2026 14:44",
  },
  {
    id: "CK-8110",
    type: "Havale",
    user: {
      fullName: "Sila Erdem",
      username: "@silaerdem",
    },
    bank: "HALKBANK",
    iban: "TR59 0012 8000 0000 4785 1132 18",
    amount: "46.800 TL",
    action: "Bekliyor",
    rejectReason: "-",
    date: "20.04.2026 09:22",
  },
  {
    id: "CK-8111",
    type: "FAST",
    user: {
      fullName: "Mert Can",
      username: "@mertcanx",
    },
    bank: "YAPI KREDI",
    iban: "TR35 0006 7000 0000 6721 5098 44",
    amount: "88.250 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "19.04.2026 16:08",
  },
  {
    id: "CK-8112",
    type: "Havale",
    user: {
      fullName: "Elif Su Aksoy",
      username: "@elifsuaksoy",
    },
    bank: "VAKIFBANK",
    iban: "TR84 0001 5000 0000 1357 2496 83",
    amount: "52.400 TL",
    action: "Inceleniyor",
    rejectReason: "-",
    date: "18.04.2026 11:11",
  },
  {
    id: "CK-8113",
    type: "FAST",
    user: {
      fullName: "Furkan Cakir",
      username: "@furknckr",
    },
    bank: "KUVEYTTURK",
    iban: "TR72 0020 5000 0000 1112 3456 90",
    amount: "73.900 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "17.04.2026 15:37",
  },
  {
    id: "CK-8114",
    type: "Havale",
    user: {
      fullName: "Nazli Kiran",
      username: "@nazlikrn",
    },
    bank: "DENIZBANK",
    iban: "TR43 0013 4000 0000 5087 6624 91",
    amount: "27.750 TL",
    action: "Bekliyor",
    rejectReason: "-",
    date: "16.04.2026 12:05",
  },
  {
    id: "CK-8115",
    type: "FAST",
    user: {
      fullName: "Kaan Tufekci",
      username: "@kaantfkc",
    },
    bank: "ENPARA",
    iban: "TR61 0111 1000 0000 1245 0098 65",
    amount: "64.300 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "15.04.2026 17:20",
  },
  {
    id: "CK-8116",
    type: "Havale",
    user: {
      fullName: "Zeynep Kocak",
      username: "@zeykocak",
    },
    bank: "TEB",
    iban: "TR08 0032 0000 0000 9123 4567 88",
    amount: "34.600 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "14.04.2026 10:42",
  },
  {
    id: "CK-8117",
    type: "FAST",
    user: {
      fullName: "Berat Simsek",
      username: "@beratsmsk",
    },
    bank: "ING BANK",
    iban: "TR96 0064 0000 0000 7778 1987 54",
    amount: "95.000 TL",
    action: "Inceleniyor",
    rejectReason: "-",
    date: "13.04.2026 18:14",
  },
  {
    id: "CK-8118",
    type: "Havale",
    user: {
      fullName: "Asli Cetin",
      username: "@aslictn",
    },
    bank: "GARANTI",
    iban: "TR17 0006 2000 0000 4512 7741 20",
    amount: "42.900 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "12.04.2026 13:28",
  },
  {
    id: "CK-8119",
    type: "FAST",
    user: {
      fullName: "Yigit Karaca",
      username: "@ygtkrca",
    },
    bank: "IS BANKASI",
    iban: "TR55 0064 0000 0000 3201 9087 44",
    amount: "58.700 TL",
    action: "Bekliyor",
    rejectReason: "-",
    date: "11.04.2026 09:58",
  },
  {
    id: "CK-8120",
    type: "Havale",
    user: {
      fullName: "Dilara Bozkurt",
      username: "@dlarabzkrt",
    },
    bank: "ODEABANK",
    iban: "TR14 0146 1000 0000 8971 6625 17",
    amount: "39.850 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "10.04.2026 14:10",
  },
  {
    id: "CK-8121",
    type: "FAST",
    user: {
      fullName: "Berkay Aras",
      username: "@berkyaras",
    },
    bank: "ZIRAAT BANKASI",
    iban: "TR90 0001 0000 0000 6712 3345 29",
    amount: "71.100 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "09.04.2026 11:52",
  },
  {
    id: "CK-8122",
    type: "Havale",
    user: {
      fullName: "Cansu Ulas",
      username: "@cansuulas",
    },
    bank: "AKTIF BANK",
    iban: "TR44 0092 1000 0000 1208 7543 10",
    amount: "29.400 TL",
    action: "Inceleniyor",
    rejectReason: "-",
    date: "08.04.2026 16:21",
  },
  {
    id: "CK-8123",
    type: "FAST",
    user: {
      fullName: "Hakan Eren",
      username: "@hakaneren",
    },
    bank: "FIBABANKA",
    iban: "TR28 0106 3000 0000 5432 1765 82",
    amount: "83.600 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "07.04.2026 10:03",
  },
  {
    id: "CK-8124",
    type: "Havale",
    user: {
      fullName: "Nisa Gunduz",
      username: "@nisagndz",
    },
    bank: "TURKIYE FINANS",
    iban: "TR76 0205 6000 0000 3111 9654 08",
    amount: "36.250 TL",
    action: "Bekliyor",
    rejectReason: "-",
    date: "06.04.2026 13:47",
  },
  {
    id: "CK-8125",
    type: "FAST",
    user: {
      fullName: "Onur Guler",
      username: "@onurglr",
    },
    bank: "ALBARAKA",
    iban: "TR18 0203 4000 0000 8796 5512 47",
    amount: "66.900 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "05.04.2026 15:34",
  },
  {
    id: "CK-8126",
    type: "Havale",
    user: {
      fullName: "Sude Gok",
      username: "@sudegok",
    },
    bank: "ANADOLU BANK",
    iban: "TR63 0143 2000 0000 1944 2230 76",
    amount: "48.000 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "04.04.2026 12:12",
  },
  {
    id: "CK-8127",
    type: "FAST",
    user: {
      fullName: "Umut Celik",
      username: "@umutclk",
    },
    bank: "HSBC",
    iban: "TR39 0123 0000 0000 4185 2077 13",
    amount: "79.500 TL",
    action: "Inceleniyor",
    rejectReason: "-",
    date: "03.04.2026 17:08",
  },
  {
    id: "CK-8128",
    type: "Havale",
    user: {
      fullName: "Buse Tekin",
      username: "@busetekin",
    },
    bank: "BURGAN BANK",
    iban: "TR58 0129 1000 0000 7012 8845 36",
    amount: "33.700 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "02.04.2026 11:43",
  },
  {
    id: "CK-8129",
    type: "FAST",
    user: {
      fullName: "Deniz Aydin",
      username: "@dnzydn",
    },
    bank: "VAKIF KATILIM",
    iban: "TR87 0206 5000 0000 2291 6483 59",
    amount: "55.100 TL",
    action: "Gonderildi",
    rejectReason: "-",
    date: "01.04.2026 09:15",
  },
];

const profileSeed: ProfileState = {
  fullName: "Sanchez Admin",
  email: "user@sanchezfast.com",
  username: "sanchezfast",
  twoFactor: true,
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const REFERENCE_TODAY = new Date(2026, 3, 26, 12, 0, 0);
const TRANSACTION_SITES = ["SanchezFast Ana", "SanchezFast VIP", "SanchezFast Mobile", "SanchezFast Lite"];

function parsePanelDate(value: string) {
  const [datePart, timePart = "00:00"] = value.split(" ");
  const [day, month, year] = datePart.split(".").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);
  return new Date(year, month - 1, day, hours || 0, minutes || 0, 0, 0);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

function shiftDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatDateBadge(date: Date) {
  const day = `${date.getDate()}`.padStart(2, "0");
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function createDefaultAccountForm(companies: Company[]): AccountFormState {
  return {
    holder: "",
    bank: modalBankOptions[0].label,
    bankCode: modalBankOptions[0].code,
    minAmount: "",
    maxAmount: "",
    iban: "TR",
    company: companies[0]?.name ?? "FAST-1",
    active: true,
  };
}

function createDefaultTransactionFilters(): TransactionFilters {
  return {
    bank: "Tum Bankalar",
    iban: "Tum IBANlar",
    site: "Tum Siteler",
    company: "Tum Sirketler",
    type: "Tum Islem Tipleri",
    status: "Tum Durumlar",
    username: "",
    fullName: "",
    transactionId: "",
  };
}

function getActiveFilterCount(filters: TransactionFilters) {
  let count = 0;
  if (filters.bank !== "Tum Bankalar") count += 1;
  if (filters.iban !== "Tum IBANlar") count += 1;
  if (filters.site !== "Tum Siteler") count += 1;
  if (filters.company !== "Tum Sirketler") count += 1;
  if (filters.type !== "Tum Islem Tipleri") count += 1;
  if (filters.status !== "Tum Durumlar") count += 1;
  if (filters.username.trim()) count += 1;
  if (filters.fullName.trim()) count += 1;
  if (filters.transactionId.trim()) count += 1;
  return count;
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  const saved = window.localStorage.getItem(key);
  return saved ? (JSON.parse(saved) as T) : fallback;
}

function writeStorage<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function Icon({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-4 w-4 items-center justify-center text-current ${className}`}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

function HomeIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <path d="M2 7.1L8 2l6 5.1v6.4H9.8V9.6H6.2v3.9H2V7.1Z" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function BarsIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <rect x="2" y="8" width="2.2" height="6" rx="1" fill="currentColor" />
        <rect x="6.9" y="5" width="2.2" height="9" rx="1" fill="currentColor" />
        <rect x="11.8" y="2" width="2.2" height="12" rx="1" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function ArrowsIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <path d="M3 5h8.2L9.1 2.9 10 2l4 4-4 4-.9-.9 2.1-2.1H3V5Zm10 6H4.8l2.1 2.1L6 14l-4-4 4-4 .9.9L4.8 9H13v2Z" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function BuildingIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <path d="M1.5 14h13v-1.7h-13V14Zm1.7-3h1.6V6.8H3.2V11Zm3 0h1.6V6.8H6.2V11Zm3 0h1.6V6.8H9.2V11Zm3 0h1.6V6.8h-1.6V11ZM2.2 5.5 8 2l5.8 3.5H2.2Z" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function GridIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" />
        <rect x="9.5" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" />
        <rect x="2" y="9.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
        <rect x="9.5" y="9.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function UserIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <circle cx="8" cy="5" r="3" fill="currentColor" />
        <path d="M2.5 14c.6-2.5 2.7-4 5.5-4s4.9 1.5 5.5 4h-11Z" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function BellIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <path d="M8 2.2a3.3 3.3 0 0 0-3.3 3.3v1.2c0 .8-.3 1.5-.8 2.1L2.8 10h10.4L12 8.8a3.3 3.3 0 0 1-.8-2.1V5.5A3.3 3.3 0 0 0 8 2.2Zm0 11.6a1.8 1.8 0 0 0 1.6-1H6.4a1.8 1.8 0 0 0 1.6 1Z" fill="currentColor" />
      </svg>
    </Icon>
  );
}

function GearIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <path d="M8 4.8A3.2 3.2 0 1 0 8 11.2 3.2 3.2 0 0 0 8 4.8Zm6 3.2-.9-.3a5 5 0 0 0-.4-1l.5-.8-1.2-1.2-.8.5c-.3-.2-.7-.3-1-.4L9.9 2H6.1l-.3.9c-.4.1-.7.2-1 .4l-.8-.5L2.8 4l.5.8c-.2.3-.3.7-.4 1L2 8l.9.3c.1.4.2.7.4 1l-.5.8L4 11.3l.8-.5c.3.2.7.3 1 .4l.3.9h3.8l.3-.9c.4-.1.7-.2 1-.4l.8.5 1.2-1.2-.5-.8c.2-.3.3-.7.4-1L14 8Z" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    </Icon>
  );
}

function LogoutIcon() {
  return (
    <Icon>
      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <path d="M6 2H3.5A1.5 1.5 0 0 0 2 3.5v9A1.5 1.5 0 0 0 3.5 14H6" stroke="currentColor" strokeWidth="1.2" />
        <path d="M9 11.5 12.5 8 9 4.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M12 8H5.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </Icon>
  );
}

function Toggle({
  checked,
  onToggle,
  disabled = false,
}: {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onToggle}
      disabled={disabled}
      className={`group relative inline-flex h-8 w-[46px] items-center rounded-full border transition-all duration-300 ease-out ${
        checked
          ? "border-[#9e64ff] bg-[linear-gradient(90deg,#6f2cff_0%,#8d4bff_55%,#7d39ff_100%)] shadow-[0_0_0_1px_rgba(161,107,255,0.22),0_8px_20px_rgba(116,51,255,0.4)]"
          : "border-white/10 bg-[linear-gradient(180deg,rgba(65,56,91,0.95)_0%,rgba(49,42,69,0.98)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
      } ${disabled ? "opacity-65 saturate-75" : ""}`}
      aria-pressed={checked}
      aria-disabled={disabled}
    >
      <span
        className={`absolute h-6 w-6 rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffffff_0%,#fbfbff_52%,#ece7ff_100%)] shadow-[0_5px_14px_rgba(0,0,0,0.34)] transition-all duration-300 ease-out ${
          checked ? "translate-x-[20px]" : "translate-x-[3px]"
        }`}
      />
      <span
        className={`pointer-events-none absolute inset-0 rounded-full opacity-0 transition duration-300 group-hover:opacity-100 ${
          checked ? "bg-white/[0.08]" : "bg-white/[0.03]"
        }`}
      />
    </button>
  );
}

function StatusBadge({
  children,
  tone = "violet",
}: {
  children: React.ReactNode;
  tone?: "violet" | "green" | "amber";
}) {
  const classes =
    tone === "green"
      ? "bg-emerald-400/14 text-emerald-200 border-emerald-400/20"
      : tone === "amber"
        ? "bg-amber-400/14 text-amber-200 border-amber-400/20"
        : "bg-violet-400/14 text-violet-100 border-violet-400/20";

  return <span className={`rounded-full border px-3 py-1 text-xs font-medium ${classes}`}>{children}</span>;
}

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`sf-panel rounded-[22px] ${className}`}>{children}</section>;
}

function MetricCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-[20px] border border-white/8 bg-white/[0.025] p-5 shadow-[0_20px_45px_rgba(7,9,17,0.24)]">
      <div className="text-sm text-white/55">{title}</div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</div>
      <div className="mt-2 text-sm text-white/40">{detail}</div>
    </div>
  );
}

function TableShell({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Panel className="overflow-visible">
      <div className="flex flex-col gap-4 border-b border-white/8 px-5 py-5 md:flex-row md:items-center md:justify-between">
        <h3 className="text-xl font-semibold text-white">{title}</h3>
        {actions}
      </div>
      <div className="px-4 py-4 md:px-5 md:py-5">{children}</div>
    </Panel>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  isOpen,
  isActive,
  onToggle,
}: {
  label: string;
  value: string;
  options: FilterSelectOption[];
  onChange: (value: string) => void;
  isOpen: boolean;
  isActive?: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative">
      <span
        className={`pointer-events-none absolute left-4 top-2 z-10 text-[11px] uppercase tracking-[0.16em] transition ${
          isOpen || isActive ? "text-[#a978ff]" : "text-white/28"
        }`}
      >
        {label}
      </span>
      <button
        type="button"
        onClick={onToggle}
        className={`flex min-h-[48px] w-full items-end justify-between rounded-[14px] border bg-[linear-gradient(180deg,rgba(255,255,255,0.035)_0%,rgba(255,255,255,0.018)_100%)] px-3.5 pb-2 pt-4.5 text-left text-[13px] text-white transition ${
          isOpen
            ? "border-[#8d4dff] shadow-[0_0_0_1px_rgba(141,77,255,0.2),0_8px_24px_rgba(141,77,255,0.18)]"
            : isActive
              ? "border-[#8d4dff]/50 bg-[linear-gradient(180deg,rgba(141,77,255,0.11)_0%,rgba(255,255,255,0.02)_100%)]"
              : "border-white/8 hover:border-violet-400/20 hover:bg-violet-400/[0.05]"
        }`}
      >
        <span className="truncate">{value}</span>
        <span className={`ml-4 transition ${isOpen || isActive ? "text-[#bea2ff]" : "text-white/50"} ${isOpen ? "rotate-180" : ""}`}>v</span>
      </button>
      {isOpen ? (
        <div className="sf-select-menu z-30 mt-2 max-h-[260px] overflow-y-auto">
          {options.map((option) => (
            <button
              key={`${label}-${option.value}`}
              type="button"
              onClick={() => {
                onChange(option.value);
              }}
              className={`sf-select-item ${value === option.value ? "bg-violet-500/14 text-white" : ""}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function FilterTextField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative block">
      <span className="pointer-events-none absolute left-4 top-2 z-10 text-[11px] uppercase tracking-[0.16em] text-white/28">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[14px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.035)_0%,rgba(255,255,255,0.018)_100%)] px-3.5 pb-2 pt-4.5 text-[13px] text-white outline-none transition placeholder:text-white/24 focus:border-violet-400/28 focus:bg-violet-400/[0.04]"
      />
    </label>
  );
}

export function AdminDashboard() {
  const [currentAuthUser, setCurrentAuthUser] = useState<AuthSessionUser | null>(() =>
    readStorage<AuthSessionUser | null>("sf-current-user", null),
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readStorage<boolean>("sf-authenticated", false) && !!readStorage<AuthSessionUser | null>("sf-current-user", null),
  );
  const [loginForm, setLoginForm] = useState<LoginFormState>({
    email: "",
    password: "",
  });
  const [loginError, setLoginError] = useState("");
  const [activePage, setActivePage] = useState<PageKey>(() =>
    readStorage<PageKey>("sf-active-page", "dashboard"),
  );
  const [bankingTab, setBankingTab] = useState<BankingTab>(() =>
    readStorage<BankingTab>("sf-banking-tab", "accounts"),
  );
  const [companies, setCompanies] = useState<Company[]>(() =>
    normalizeCompanies(readStorage<Company[]>("sf-companies", companySeed)),
  );
  const [accounts, setAccounts] = useState<BankAccount[]>(() =>
    readStorage<BankAccount[]>("sf-accounts", accountSeed),
  );
  const [authUsers, setAuthUsers] = useState<AuthUserRecord[]>(() =>
    readStorage<AuthUserRecord[]>("sf-auth-users", AUTH_USERS),
  );
  const [banks, setBanks] = useState<Bank[]>(() =>
    normalizeBanks(readStorage<Bank[]>("sf-banks", bankSeed)),
  );
  const [profile, setProfile] = useState<ProfileState>(() => {
    const savedProfile = readStorage<ProfileState>("sf-profile", profileSeed);
    return currentAuthUser
      ? {
          ...savedProfile,
          fullName: currentAuthUser.displayName,
          email: currentAuthUser.email,
          username: currentAuthUser.username,
        }
      : savedProfile;
  });
  const [companySearch, setCompanySearch] = useState("");
  const [onlyActiveCompanies, setOnlyActiveCompanies] = useState(true);
  const [accountSearch, setAccountSearch] = useState("");
  const [accountCompanyFilter, setAccountCompanyFilter] = useState("Tum Sirketler");
  const [bankSearch, setBankSearch] = useState("");
  const [onlyListedBanks, setOnlyListedBanks] = useState(true);
  const [bankMethod, setBankMethod] = useState("Tum Yontemler");
  const [datePreset, setDatePreset] = useState("3 Gun");
  const [customDateFrom, setCustomDateFrom] = useState("2026-04-24");
  const [customDateTo, setCustomDateTo] = useState("2026-04-26");
  const [editingAccountId, setEditingAccountId] = useState<number | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [flashMessage, setFlashMessage] = useState("");
  const messageTimerRef = useRef<number | null>(null);
  const [accountForm, setAccountForm] = useState<AccountFormState>(() => createDefaultAccountForm(companySeed));
  const [depositFilters, setDepositFilters] = useState<TransactionFilters>(() => createDefaultTransactionFilters());
  const [withdrawalFilters, setWithdrawalFilters] = useState<TransactionFilters>(() => createDefaultTransactionFilters());
  const [depositFilterPanelOpen, setDepositFilterPanelOpen] = useState(false);
  const [withdrawalFilterPanelOpen, setWithdrawalFilterPanelOpen] = useState(false);

  useEffect(() => writeStorage("sf-authenticated", isAuthenticated), [isAuthenticated]);
  useEffect(() => writeStorage("sf-current-user", currentAuthUser), [currentAuthUser]);
  useEffect(() => writeStorage("sf-active-page", activePage), [activePage]);
  useEffect(() => writeStorage("sf-banking-tab", bankingTab), [bankingTab]);
  useEffect(() => writeStorage("sf-companies", companies), [companies]);
  useEffect(() => writeStorage("sf-accounts", accounts), [accounts]);
  useEffect(() => writeStorage("sf-auth-users", authUsers), [authUsers]);
  useEffect(() => writeStorage("sf-banks", banks), [banks]);
  useEffect(() => writeStorage("sf-profile", profile), [profile]);

  const filteredCompanies = useMemo(
    () =>
      companies.filter((company) => {
        const matchesSearch = company.name.toLowerCase().includes(companySearch.toLowerCase());
        const matchesActive = onlyActiveCompanies ? company.active : true;
        return matchesSearch && matchesActive;
      }),
    [companies, companySearch, onlyActiveCompanies],
  );

  const filteredAccounts = useMemo(
    () => {
      const base = accounts.filter((account) => {
        const matchesSearch = account.holder.toLowerCase().includes(accountSearch.toLowerCase());
        const matchesCompany =
          accountCompanyFilter === "Tum Sirketler" ? true : account.company === accountCompanyFilter;
        return matchesSearch && matchesCompany;
      });

      return base;
    },
    [accounts, accountCompanyFilter, accountSearch],
  );

  const areAnyAccountsActive = accounts.some((account) => account.active);

  const filteredBanks = useMemo(
    () =>
      banks.filter((bank) => {
        const matchesSearch = bank.name.toLowerCase().includes(bankSearch.toLowerCase());
        const matchesListed = onlyListedBanks ? bank.listed : true;
        const matchesMethod = bankMethod === "Tum Yontemler" ? true : bank.method === bankMethod;
        return matchesSearch && matchesListed && matchesMethod;
      }),
    [banks, bankMethod, bankSearch, onlyListedBanks],
  );

  const activeDateRange = useMemo(() => {
    const today = new Date(REFERENCE_TODAY);

    if (datePreset === "Bugun") {
      return { start: startOfDay(today), end: endOfDay(today) };
    }

    if (datePreset === "3 Gun") {
      return { start: startOfDay(shiftDays(today, -2)), end: endOfDay(today) };
    }

    if (datePreset === "7 Gun") {
      return { start: startOfDay(shiftDays(today, -6)), end: endOfDay(today) };
    }

    if (datePreset === "30 Gun") {
      return { start: startOfDay(shiftDays(today, -29)), end: endOfDay(today) };
    }

    if (datePreset === "Bu Ay") {
      return { start: new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0), end: endOfDay(today) };
    }

    const rawFrom = customDateFrom ? new Date(`${customDateFrom}T00:00:00`) : startOfDay(today);
    const rawTo = customDateTo ? new Date(`${customDateTo}T23:59:59`) : endOfDay(today);
    const start = rawFrom <= rawTo ? rawFrom : startOfDay(rawTo);
    const end = rawFrom <= rawTo ? rawTo : endOfDay(rawFrom);

    return { start, end };
  }, [customDateFrom, customDateTo, datePreset]);

  const dateRangeLabel = `${formatDateBadge(activeDateRange.start)} - ${formatDateBadge(activeDateRange.end)}`;

  const depositAccounts = accounts.length > 0 ? accounts : accountSeed;

  const depositEntries = useMemo(
    () =>
      depositRows.map((row, index) => {
        const destinationAccount = depositAccounts[index % depositAccounts.length];

        return {
          ...row,
          destinationAccount,
          site: TRANSACTION_SITES[index % TRANSACTION_SITES.length],
          company: destinationAccount.company,
        };
      }),
    [depositAccounts],
  );

  const withdrawalEntries = useMemo(
    () =>
      withdrawalRows.map((row, index) => ({
        ...row,
        site: TRANSACTION_SITES[(index + 1) % TRANSACTION_SITES.length],
        company: companies[index % companies.length]?.name ?? "FAST-1",
      })),
    [companies],
  );

  const depositFilterOptions = useMemo(() => {
    const banks = Array.from(new Set(depositEntries.map((row) => row.destinationAccount.bank)));
    const ibans = Array.from(new Set(depositEntries.map((row) => row.destinationAccount.iban)));
    const sites = Array.from(new Set(depositEntries.map((row) => row.site)));
    const companyOptions = Array.from(new Set(depositEntries.map((row) => row.company)));
    const types = Array.from(new Set(depositEntries.map((row) => row.type)));
    const statuses = Array.from(new Set(depositEntries.map((row) => row.status)));

    return {
      banks: [{ label: "Tum Bankalar", value: "Tum Bankalar" }, ...banks.map((item) => ({ label: item, value: item }))],
      ibans: [{ label: "Tum IBANlar", value: "Tum IBANlar" }, ...ibans.map((item) => ({ label: item, value: item }))],
      sites: [{ label: "Tum Siteler", value: "Tum Siteler" }, ...sites.map((item) => ({ label: item, value: item }))],
      companies: [
        { label: "Tum Sirketler", value: "Tum Sirketler" },
        ...companyOptions.map((item) => ({ label: item, value: item })),
      ],
      types: [
        { label: "Tum Islem Tipleri", value: "Tum Islem Tipleri" },
        ...types.map((item) => ({ label: item, value: item })),
      ],
      statuses: [
        { label: "Tum Durumlar", value: "Tum Durumlar" },
        ...statuses.map((item) => ({ label: item, value: item })),
      ],
    };
  }, [depositEntries]);

  const withdrawalFilterOptions = useMemo(() => {
    const banks = Array.from(new Set(withdrawalEntries.map((row) => row.bank)));
    const ibans = Array.from(new Set(withdrawalEntries.map((row) => row.iban)));
    const sites = Array.from(new Set(withdrawalEntries.map((row) => row.site)));
    const companyOptions = Array.from(new Set(withdrawalEntries.map((row) => row.company)));
    const types = Array.from(new Set(withdrawalEntries.map((row) => row.type)));
    const statuses = Array.from(new Set(withdrawalEntries.map((row) => row.action)));

    return {
      banks: [{ label: "Tum Bankalar", value: "Tum Bankalar" }, ...banks.map((item) => ({ label: item, value: item }))],
      ibans: [{ label: "Tum IBANlar", value: "Tum IBANlar" }, ...ibans.map((item) => ({ label: item, value: item }))],
      sites: [{ label: "Tum Siteler", value: "Tum Siteler" }, ...sites.map((item) => ({ label: item, value: item }))],
      companies: [
        { label: "Tum Sirketler", value: "Tum Sirketler" },
        ...companyOptions.map((item) => ({ label: item, value: item })),
      ],
      types: [
        { label: "Tum Islem Tipleri", value: "Tum Islem Tipleri" },
        ...types.map((item) => ({ label: item, value: item })),
      ],
      statuses: [
        { label: "Tum Durumlar", value: "Tum Durumlar" },
        ...statuses.map((item) => ({ label: item, value: item })),
      ],
    };
  }, [withdrawalEntries]);

  const filteredDeposits = useMemo(
    () =>
      depositEntries
        .filter((row) => {
          const rowDate = parsePanelDate(row.date);
          const matchesDate = rowDate >= activeDateRange.start && rowDate <= activeDateRange.end;
          const matchesBank =
            depositFilters.bank === "Tum Bankalar" ? true : row.destinationAccount.bank === depositFilters.bank;
          const matchesIban =
            depositFilters.iban === "Tum IBANlar" ? true : row.destinationAccount.iban === depositFilters.iban;
          const matchesSite = depositFilters.site === "Tum Siteler" ? true : row.site === depositFilters.site;
          const matchesCompany =
            depositFilters.company === "Tum Sirketler" ? true : row.company === depositFilters.company;
          const matchesType =
            depositFilters.type === "Tum Islem Tipleri" ? true : row.type === depositFilters.type;
          const matchesStatus =
            depositFilters.status === "Tum Durumlar" ? true : row.status === depositFilters.status;
          const matchesUsername = row.user.username
            .toLowerCase()
            .includes(depositFilters.username.toLowerCase());
          const matchesFullName = row.user.fullName
            .toLowerCase()
            .includes(depositFilters.fullName.toLowerCase());
          const matchesTransactionId = row.id.toLowerCase().includes(depositFilters.transactionId.toLowerCase());

          return (
            matchesDate &&
            matchesBank &&
            matchesIban &&
            matchesSite &&
            matchesCompany &&
            matchesType &&
            matchesStatus &&
            matchesUsername &&
            matchesFullName &&
            matchesTransactionId
          );
        })
        .map((row) => row),
    [activeDateRange, depositEntries, depositFilters],
  );

  const filteredWithdrawals = useMemo(
    () =>
      withdrawalEntries.filter((row) => {
        const rowDate = parsePanelDate(row.date);
        const matchesDate = rowDate >= activeDateRange.start && rowDate <= activeDateRange.end;
        const matchesBank = withdrawalFilters.bank === "Tum Bankalar" ? true : row.bank === withdrawalFilters.bank;
        const matchesIban = withdrawalFilters.iban === "Tum IBANlar" ? true : row.iban === withdrawalFilters.iban;
        const matchesSite = withdrawalFilters.site === "Tum Siteler" ? true : row.site === withdrawalFilters.site;
        const matchesCompany =
          withdrawalFilters.company === "Tum Sirketler" ? true : row.company === withdrawalFilters.company;
        const matchesType =
          withdrawalFilters.type === "Tum Islem Tipleri" ? true : row.type === withdrawalFilters.type;
        const matchesStatus =
          withdrawalFilters.status === "Tum Durumlar" ? true : row.action === withdrawalFilters.status;
        const matchesUsername = row.user.username
          .toLowerCase()
          .includes(withdrawalFilters.username.toLowerCase());
        const matchesFullName = row.user.fullName
          .toLowerCase()
          .includes(withdrawalFilters.fullName.toLowerCase());
        const matchesTransactionId = row.id.toLowerCase().includes(withdrawalFilters.transactionId.toLowerCase());

        return (
          matchesDate &&
          matchesBank &&
          matchesIban &&
          matchesSite &&
          matchesCompany &&
          matchesType &&
          matchesStatus &&
          matchesUsername &&
          matchesFullName &&
          matchesTransactionId
        );
    }),
    [activeDateRange, withdrawalEntries, withdrawalFilters],
  );

  const canManageCompanies = currentAuthUser?.canManageCompanies ?? false;

  function setMessage(message: string) {
    setFlashMessage(message);
    if (messageTimerRef.current) {
      window.clearTimeout(messageTimerRef.current);
    }
    messageTimerRef.current = window.setTimeout(() => {
      setFlashMessage("");
    }, 2600);
  }

  function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = loginForm.email.trim().toLowerCase();
    const matchedUser = authUsers.find((user) => user.email === normalizedEmail);

    if (!matchedUser) {
      setLoginError("Bu email ile giris yetkin bulunmuyor.");
      return;
    }

    if (loginForm.password !== matchedUser.password) {
      setLoginError("Sifre yanlis.");
      return;
    }

    setLoginError("");
    setCurrentAuthUser({
      email: matchedUser.email,
      displayName: matchedUser.displayName,
      username: matchedUser.username,
      role: matchedUser.role,
      canManageCompanies: matchedUser.canManageCompanies,
    });
    setProfile((current) => ({
      ...current,
      fullName: matchedUser.displayName,
      email: matchedUser.email,
      username: matchedUser.username,
    }));
    setIsAuthenticated(true);
  }

  function handleLogout() {
    setIsAuthenticated(false);
    setCurrentAuthUser(null);
    setLoginForm({
      email: "",
      password: "",
    });
    setLoginError("");
    setOpenDropdownId(null);
    setShowAccountModal(false);
  }

  function closeAccountModal() {
    setShowAccountModal(false);
    setOpenDropdownId(null);
    setEditingAccountId(null);
    setAccountForm(createDefaultAccountForm(companies));
  }

  function openNewAccountModal() {
    setEditingAccountId(null);
    setAccountForm(createDefaultAccountForm(companies));
    setOpenDropdownId(null);
    setShowAccountModal(true);
  }

  function openEditAccountModal(account: BankAccount) {
    setEditingAccountId(account.id);
    setAccountForm({
      holder: account.holder,
      bank: account.bank,
      bankCode: account.bankCode,
      minAmount: account.minAmount,
      maxAmount: account.maxAmount,
      iban: account.iban,
      company: account.company,
      active: account.active,
    });
    setOpenDropdownId(null);
    setShowAccountModal(true);
  }

  function updateCompany(id: number, key: keyof Pick<Company, "active" | "depositActive" | "withdrawalActive">) {
    setCompanies((current) =>
      current.map((company) =>
        company.id === id
          ? { ...company, [key]: !company[key], updatedAt: "26.04.2026 13:45:12" }
          : company,
      ),
    );
  }

  function addBankAccount() {
    if (!accountForm.holder || !accountForm.iban || !accountForm.minAmount || !accountForm.maxAmount) {
      setMessage(editingAccountId ? "Hesabi guncellemek icin tum alanlari doldur." : "Yeni hesap icin tum alanlari doldur.");
      return;
    }

    if (editingAccountId) {
      setAccounts((current) =>
        current.map((account) =>
          account.id === editingAccountId
            ? {
                ...account,
                holder: accountForm.holder,
                bank: accountForm.bank,
                bankCode: accountForm.bankCode,
                minAmount: accountForm.minAmount,
                maxAmount: accountForm.maxAmount,
                iban: accountForm.iban,
                company: accountForm.company,
                active: accountForm.active,
              }
            : account,
        ),
      );
      closeAccountModal();
      setMessage("Banka hesabi guncellendi.");
      return;
    }

    setAccounts((current) => [
      {
        id: Date.now(),
        holder: accountForm.holder,
        bank: accountForm.bank,
        bankCode: accountForm.bankCode,
        minAmount: accountForm.minAmount,
        maxAmount: accountForm.maxAmount,
        iban: accountForm.iban,
        company: accountForm.company,
        createdAt: "26.04.2026 13:55",
        active: accountForm.active,
      },
      ...current,
    ]);

    closeAccountModal();
    setMessage("Yeni banka hesabi olusturuldu.");
  }

  function deleteBankAccount(id: number) {
    setAccounts((current) => current.filter((account) => account.id !== id));
    setMessage("Banka hesabi silindi.");
  }

  function setAllAccountsActive(active: boolean) {
    setAccounts((current) => current.map((account) => ({ ...account, active })));
    setMessage(active ? "Tum hesaplar aktif yapildi." : "Tum hesaplar pasif yapildi.");
  }

  function saveProfile() {
    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      setMessage("Yeni parola ve onay alani ayni olmali.");
      return;
    }

    if (profile.newPassword) {
      const activeUser = currentAuthUser ? authUsers.find((user) => user.email === currentAuthUser.email) : null;

      if (!activeUser) {
        setMessage("Aktif kullanici bilgisi bulunamadi.");
        return;
      }

      if (profile.currentPassword !== activeUser.password) {
        setMessage("Mevcut sifre hatali.");
        return;
      }

      setAuthUsers((current) =>
        current.map((user) =>
          user.email === activeUser.email
            ? {
                ...user,
                password: profile.newPassword,
              }
            : user,
        ),
      );
    }

    setProfile((current) => ({
      ...current,
      email: currentAuthUser?.email ?? current.email,
      username: currentAuthUser?.username ?? current.username,
      fullName: currentAuthUser?.displayName ?? current.fullName,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }));
    setMessage(profile.newPassword ? "Parola guncellendi." : "Profil ayarlari kaydedildi.");
  }

  function toggleBank(id: number, key: "listed" | "active") {
    setBanks((current) => current.map((bank) => (bank.id === id ? { ...bank, [key]: !bank[key] } : bank)));
  }

  function navIcon(page: PageKey) {
    switch (page) {
      case "dashboard":
        return <HomeIcon />;
      case "deposits":
        return <BarsIcon />;
      case "withdrawals":
        return <ArrowsIcon />;
      case "banking":
        return <BuildingIcon />;
      case "companies":
        return <GridIcon />;
      case "profile":
        return <UserIcon />;
      default:
        return <HomeIcon />;
    }
  }

  function renderDateFilterBar(mode: "deposits" | "withdrawals") {
    const filters = mode === "deposits" ? depositFilters : withdrawalFilters;
    const activeCount = getActiveFilterCount(filters);
    const isOpen = mode === "deposits" ? depositFilterPanelOpen : withdrawalFilterPanelOpen;
    const toggleOpen = () => {
      setOpenDropdownId(null);
      if (mode === "deposits") {
        setDepositFilterPanelOpen((current) => !current);
        return;
      }
      setWithdrawalFilterPanelOpen((current) => !current);
    };

    return (
      <Panel className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <button
            type="button"
            onClick={toggleOpen}
            className={`self-start rounded-full border px-4 py-2.5 text-sm font-medium transition ${
              isOpen
                ? "border-violet-400/26 bg-violet-400/[0.1] text-white"
                : "border-white/10 bg-white/[0.04] text-white/76 hover:border-white/16 hover:bg-white/[0.06]"
            }`}
          >
            Filtreler
            {activeCount > 0 ? (
              <span className="ml-2 rounded-full bg-[linear-gradient(90deg,#7b43ff_0%,#9b67ff_100%)] px-2 py-0.5 text-[11px] font-semibold text-white shadow-[0_6px_16px_rgba(123,67,255,0.22)]">
                {activeCount}
              </span>
            ) : null}
          </button>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3 text-sm text-white/55">
            <span className="mr-2">Donem:</span>
            {["Bugun", "3 Gun", "7 Gun", "30 Gun", "Bu Ay", "Ozel"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setDatePreset(item)}
                className={`rounded-xl px-4 py-2 transition ${
                  datePreset === item ? "bg-violet-500 text-white" : "text-white/55 hover:bg-white/[0.04]"
                }`}
              >
                {item}
              </button>
            ))}
            <span className="rounded-xl bg-white/[0.05] px-4 py-2 text-white/75">{dateRangeLabel}</span>
          </div>
        </div>

        {datePreset === "Ozel" ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.18em] text-white/40">Baslangic Tarihi</span>
              <input
                type="date"
                value={customDateFrom}
                onChange={(event) => setCustomDateFrom(event.target.value)}
                className="sf-input"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.18em] text-white/40">Bitis Tarihi</span>
              <input
                type="date"
                value={customDateTo}
                onChange={(event) => setCustomDateTo(event.target.value)}
                className="sf-input"
              />
            </label>
          </div>
        ) : null}
      </Panel>
    );
  }

  function renderTransactionFilterPanel(mode: "deposits" | "withdrawals") {
    const filters = mode === "deposits" ? depositFilters : withdrawalFilters;
    const options = mode === "deposits" ? depositFilterOptions : withdrawalFilterOptions;
    const setFilters = mode === "deposits" ? setDepositFilters : setWithdrawalFilters;
    const isOpen = mode === "deposits" ? depositFilterPanelOpen : withdrawalFilterPanelOpen;

    const updateFilter = (key: keyof TransactionFilters, value: string) => {
      setFilters((current) => ({ ...current, [key]: value }));
    };

    if (!isOpen) {
      return null;
    }

    return (
      <Panel className="overflow-visible p-3">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/52">Detay Filtreler</h4>
          <button
            type="button"
            onClick={() => setFilters(createDefaultTransactionFilters())}
            className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/58 transition hover:border-violet-400/24 hover:bg-violet-400/[0.08] hover:text-white"
          >
            Filtreleri Temizle
          </button>
        </div>

        <div className="grid gap-2 lg:grid-cols-3 xl:grid-cols-6">
          <FilterSelect
            label="Bankalar"
            value={filters.bank}
            options={options.banks}
            onChange={(value) => {
              updateFilter("bank", value);
              setOpenDropdownId(null);
            }}
            isOpen={openDropdownId === `${mode}-filter-bank`}
            isActive={filters.bank !== "Tum Bankalar"}
            onToggle={() =>
              setOpenDropdownId((current) => (current === `${mode}-filter-bank` ? null : `${mode}-filter-bank`))
            }
          />
          <FilterSelect
            label="IBANlar"
            value={filters.iban}
            options={options.ibans}
            onChange={(value) => {
              updateFilter("iban", value);
              setOpenDropdownId(null);
            }}
            isOpen={openDropdownId === `${mode}-filter-iban`}
            isActive={filters.iban !== "Tum IBANlar"}
            onToggle={() =>
              setOpenDropdownId((current) => (current === `${mode}-filter-iban` ? null : `${mode}-filter-iban`))
            }
          />
          <FilterSelect
            label="Siteler"
            value={filters.site}
            options={options.sites}
            onChange={(value) => {
              updateFilter("site", value);
              setOpenDropdownId(null);
            }}
            isOpen={openDropdownId === `${mode}-filter-site`}
            isActive={filters.site !== "Tum Siteler"}
            onToggle={() =>
              setOpenDropdownId((current) => (current === `${mode}-filter-site` ? null : `${mode}-filter-site`))
            }
          />
          <FilterSelect
            label="Sirketler"
            value={filters.company}
            options={options.companies}
            onChange={(value) => {
              updateFilter("company", value);
              setOpenDropdownId(null);
            }}
            isOpen={openDropdownId === `${mode}-filter-company`}
            isActive={filters.company !== "Tum Sirketler"}
            onToggle={() =>
              setOpenDropdownId((current) => (current === `${mode}-filter-company` ? null : `${mode}-filter-company`))
            }
          />
          <FilterSelect
            label="Islem Tipleri"
            value={filters.type}
            options={options.types}
            onChange={(value) => {
              updateFilter("type", value);
              setOpenDropdownId(null);
            }}
            isOpen={openDropdownId === `${mode}-filter-type`}
            isActive={filters.type !== "Tum Islem Tipleri"}
            onToggle={() =>
              setOpenDropdownId((current) => (current === `${mode}-filter-type` ? null : `${mode}-filter-type`))
            }
          />
          <FilterSelect
            label="Durum"
            value={filters.status}
            options={options.statuses}
            onChange={(value) => {
              updateFilter("status", value);
              setOpenDropdownId(null);
            }}
            isOpen={openDropdownId === `${mode}-filter-status`}
            isActive={filters.status !== "Tum Durumlar"}
            onToggle={() =>
              setOpenDropdownId((current) => (current === `${mode}-filter-status` ? null : `${mode}-filter-status`))
            }
          />
        </div>

        <div className="mt-2 grid gap-2 md:grid-cols-3">
          <FilterTextField
            label="Kullanici Adi"
            value={filters.username}
            placeholder="@kullaniciadi"
            onChange={(value) => updateFilter("username", value)}
          />
          <FilterTextField
            label="Kullanici Ad Soyad"
            value={filters.fullName}
            placeholder="Ad Soyad"
            onChange={(value) => updateFilter("fullName", value)}
          />
          <FilterTextField
            label="Islem No"
            value={filters.transactionId}
            placeholder="YT-30291 / CK-8104"
            onChange={(value) => updateFilter("transactionId", value)}
          />
        </div>
      </Panel>
    );
  }

  function renderDashboard() {
    return (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Toplam Hacim" value="0 TL" detail="Son 24 saat" />
            <MetricCard title="Bekleyen Islemler" value="0" detail="Bekleyen islem bulunmuyor" />
            <MetricCard title="Net Kasa" value="0 TL" detail="Anlik mutabakat dengesi" />
            <MetricCard title="Aktif Sirket" value="1" detail="1 sirket aktif" />
          </div>
        </div>
      );
    }

  function renderDeposits() {
    return (
      <div className="space-y-6">
        {renderDateFilterBar("deposits")}
        {renderTransactionFilterPanel("deposits")}

          <TableShell
            title="Yatirim Islemleri"
          actions={
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/60">25</div>
              <button className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white">
                Disa aktar
              </button>
            </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] text-left text-sm text-white/72">
              <thead className="text-white/35">
                <tr>
                  <th className="px-4 py-3 font-medium">Islem No</th>
                  <th className="px-4 py-3 font-medium">Islem Tipi</th>
                  <th className="px-4 py-3 font-medium">Kullanici</th>
                  <th className="px-4 py-3 font-medium">Aktarilan Banka/IBAN</th>
                  <th className="px-4 py-3 font-medium">Tutar</th>
                  <th className="px-4 py-3 font-medium">Durum</th>
                  <th className="px-4 py-3 font-medium">Ret Sebebi</th>
                  <th className="px-4 py-3 font-medium">Tarih</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeposits.map((row) => (
                  <tr key={row.id} className="border-t border-white/6">
                    <td className="px-4 py-4 font-semibold text-white">{row.id}</td>
                    <td className="px-4 py-4">{row.type}</td>
                    <td className="px-4 py-4">
                      <div className="grid gap-1">
                        <span className="font-semibold text-white">{row.user.fullName}</span>
                        <span className="text-xs text-white/52">{row.user.username}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="grid gap-1">
                        <span className="font-semibold uppercase tracking-[0.03em] text-white">
                          {row.destinationAccount.holder}
                        </span>
                        <span className="text-xs font-medium text-white/68">{row.destinationAccount.bank}</span>
                        <span className="text-xs text-white/52">{row.destinationAccount.iban}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">{row.amount}</td>
                    <td className="px-4 py-4">
                      <StatusBadge tone={row.status === "Onaylandi" ? "green" : "amber"}>{row.status}</StatusBadge>
                    </td>
                    <td className="px-4 py-4">{row.rejectReason}</td>
                    <td className="px-4 py-4">{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TableShell>
      </div>
    );
  }

  function renderWithdrawals() {
    return (
      <div className="space-y-6">
        {renderDateFilterBar("withdrawals")}
        {renderTransactionFilterPanel("withdrawals")}

          <TableShell
            title="Cekim Islemleri"
          actions={
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/60">25</div>
              <button className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white">
                Disa aktar
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm text-white/72">
              <thead className="text-white/35">
                <tr>
                  <th className="px-4 py-3 font-medium">Islem No</th>
                  <th className="px-4 py-3 font-medium">Islem Tipi</th>
                  <th className="px-4 py-3 font-medium">Kullanici</th>
                    <th className="px-4 py-3 font-medium">Banka / IBAN</th>
                  <th className="px-4 py-3 font-medium">Tutar</th>
                  <th className="px-4 py-3 font-medium">Aksiyon</th>
                  <th className="px-4 py-3 font-medium">Ret Sebebi</th>
                  <th className="px-4 py-3 font-medium">Tarih</th>
                </tr>
              </thead>
              <tbody>
                {filteredWithdrawals.map((row) => (
                  <tr key={row.id} className="border-t border-white/6">
                    <td className="px-4 py-4 font-semibold text-white">{row.id}</td>
                    <td className="px-4 py-4">{row.type}</td>
                      <td className="px-4 py-4">
                        <div className="grid gap-1">
                          <span className="font-semibold text-white">{row.user.fullName}</span>
                          <span className="text-xs text-white/52">{row.user.username}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="grid gap-1">
                          <span className="font-semibold text-white">{row.bank}</span>
                          <span className="text-xs text-white/52">{row.iban}</span>
                        </div>
                      </td>
                    <td className="px-4 py-4">{row.amount}</td>
                      <td className="px-4 py-4">
                        <StatusBadge
                          tone={
                            row.action === "Gonderildi"
                              ? "green"
                              : row.action === "Bekliyor"
                                ? "amber"
                                : "violet"
                          }
                        >
                          {row.action}
                        </StatusBadge>
                      </td>
                    <td className="px-4 py-4">{row.rejectReason}</td>
                    <td className="px-4 py-4">{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TableShell>
      </div>
    );
  }

  function renderBanking() {
    return (
      <div className="space-y-6">
        <Panel className="p-2">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "accounts" as BankingTab, label: "Banka Hesaplari" },
              { key: "banks" as BankingTab, label: "Bankalar" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setBankingTab(tab.key)}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  bankingTab === tab.key
                    ? "bg-violet-500 text-white shadow-[0_12px_26px_rgba(116,62,255,0.22)]"
                    : "text-white/60 hover:bg-white/[0.04]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </Panel>

        {bankingTab === "accounts" ? (
          <TableShell
            title="Banka Hesaplari"
            actions={
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium text-white/78">Tum Hesaplar</span>
                <button
                  type="button"
                  onClick={() => setAllAccountsActive(!areAnyAccountsActive)}
                  aria-label={areAnyAccountsActive ? "Tum hesaplari pasif yap" : "Tum hesaplari aktif yap"}
                  className={`group relative inline-flex h-[38px] w-[72px] items-center rounded-full border transition-all duration-300 ${
                    areAnyAccountsActive
                      ? "border-[#9e64ff] bg-[linear-gradient(90deg,#6f2cff_0%,#8d4bff_55%,#7d39ff_100%)] shadow-[0_0_0_1px_rgba(161,107,255,0.18),0_16px_34px_rgba(103,45,234,0.3)]"
                      : "border-white/12 bg-[linear-gradient(180deg,rgba(87,72,126,0.95)_0%,rgba(68,56,102,0.98)_100%)] shadow-[0_14px_34px_rgba(24,14,40,0.28)] hover:border-white/18"
                  }`}
                >
                  <span
                    className={`absolute h-[28px] w-[28px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffffff_0%,#fbfbff_52%,#ece7ff_100%)] shadow-[0_6px_16px_rgba(0,0,0,0.28)] transition-all duration-300 ${
                      areAnyAccountsActive ? "translate-x-[39px]" : "translate-x-[4px]"
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={openNewAccountModal}
                  className="rounded-2xl bg-[linear-gradient(90deg,#ff7a12_0%,#ff8e1f_100%)] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_rgba(255,122,18,0.28)]"
                >
                  + Yeni Banka Hesabi Ekle
                </button>
              </div>
            }
          >
            <div className="mb-5 grid gap-3 xl:grid-cols-[1.1fr_1fr]">
              <input
                value={accountSearch}
                onChange={(event) => setAccountSearch(event.target.value)}
                placeholder="Ada gore ara"
                className="sf-input"
              />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdownId((current) =>
                        current === "bank-accounts-company-filter" ? null : "bank-accounts-company-filter",
                      )
                    }
                    className={`sf-select-button ${
                      openDropdownId === "bank-accounts-company-filter"
                        ? "border-[#ff8a1d] shadow-[0_0_0_1px_rgba(255,138,29,0.18),0_8px_24px_rgba(255,138,29,0.14)]"
                        : ""
                    }`}
                  >
                    <span>{accountCompanyFilter}</span>
                    <span
                      className={`transition ${
                        openDropdownId === "bank-accounts-company-filter" ? "rotate-180 text-[#ffb06e]" : ""
                      }`}
                    >
                      v
                    </span>
                  </button>
                  {openDropdownId === "bank-accounts-company-filter" ? (
                    <div className="sf-select-menu">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountCompanyFilter("Tum Sirketler");
                          setOpenDropdownId(null);
                        }}
                        className="sf-select-item"
                      >
                        Tum Sirketler
                    </button>
                    {companies.map((company) => (
                        <button
                          key={company.id}
                          type="button"
                          onClick={() => {
                            setAccountCompanyFilter(company.name);
                            setOpenDropdownId(null);
                          }}
                          className="sf-select-item"
                        >
                        {company.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm text-white/72">
                <thead className="text-white/35">
                  <tr>
                    <th className="px-4 py-3 font-medium">Ad</th>
                    <th className="px-4 py-3 font-medium">Banka</th>
                    <th className="px-4 py-3 font-medium">Banka Kodu</th>
                    <th className="px-4 py-3 font-medium">Min Tutar</th>
                    <th className="px-4 py-3 font-medium">Max Tutar</th>
                    <th className="px-4 py-3 font-medium">IBAN</th>
                    <th className="px-4 py-3 font-medium">Sirket</th>
                    <th className="px-4 py-3 font-medium">Tarih</th>
                    <th className="px-4 py-3 font-medium">Aktif</th>
                    <th className="px-4 py-3 font-medium">Islem</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAccounts.map((row) => (
                    <tr key={row.id} className="border-t border-white/6">
                      <td className="px-4 py-4 font-semibold text-white">{row.holder}</td>
                      <td className="px-4 py-4">{row.bank}</td>
                      <td className="px-4 py-4">{row.bankCode}</td>
                      <td className="px-4 py-4">{row.minAmount}</td>
                      <td className="px-4 py-4">{row.maxAmount}</td>
                      <td className="px-4 py-4">{row.iban}</td>
                      <td className="px-4 py-4">{row.company}</td>
                      <td className="px-4 py-4">{row.createdAt}</td>
                      <td className="px-4 py-4">
                        <Toggle
                          checked={row.active}
                          onToggle={() =>
                            setAccounts((current) =>
                              current.map((account) =>
                                account.id === row.id ? { ...account, active: !account.active } : account,
                              ),
                            )
                          }
                        />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditAccountModal(row)}
                              className="rounded-xl bg-[#3f3960] px-3 py-2 text-xs font-semibold text-white/88 transition hover:bg-[#4a446e]"
                            >
                              Duzenle
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBankAccount(row.id)}
                              className="rounded-xl bg-[#6c3f58] px-3 py-2 text-xs font-semibold text-[#ff9ca7] transition hover:bg-[#7b4965]"
                            >
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </TableShell>
        ) : (
          <TableShell title="Bankalar">
            <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_250px_auto]">
              <input
                value={bankSearch}
                onChange={(event) => setBankSearch(event.target.value)}
                placeholder="Banka adina gore ara"
                className="sf-input"
              />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdownId((current) =>
                        current === "bank-method-filter" ? null : "bank-method-filter",
                      )
                    }
                    className={`sf-select-button ${
                      openDropdownId === "bank-method-filter"
                        ? "border-[#ff8a1d] shadow-[0_0_0_1px_rgba(255,138,29,0.18),0_8px_24px_rgba(255,138,29,0.14)]"
                        : ""
                    }`}
                  >
                    <span>{bankMethod}</span>
                    <span
                      className={`transition ${
                        openDropdownId === "bank-method-filter" ? "rotate-180 text-[#ffb06e]" : ""
                      }`}
                    >
                      v
                    </span>
                  </button>
                  {openDropdownId === "bank-method-filter" ? (
                    <div className="sf-select-menu">
                      {["Tum Yontemler", "HAVALE", "FAST"].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setBankMethod(item);
                            setOpenDropdownId(null);
                          }}
                          className="sf-select-item"
                        >
                        {item}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <label className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white/55">
                <Toggle checked={onlyListedBanks} onToggle={() => setOnlyListedBanks((value) => !value)} />
                <span>Sadece listelenen bankalar</span>
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm text-white/72">
                <thead className="text-white/35">
                  <tr>
                    <th className="px-4 py-3 font-medium">Banka Adi</th>
                    <th className="px-4 py-3 font-medium">Kod</th>
                    <th className="px-4 py-3 font-medium">Odeme Yontemi</th>
                    <th className="px-4 py-3 font-medium">Listeleniyor mu?</th>
                    <th className="px-4 py-3 font-medium">Aktif</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBanks.map((bank) => (
                    <tr key={bank.id} className="border-t border-white/6">
                      <td className="px-4 py-4 font-semibold text-white">{bank.name}</td>
                      <td className="px-4 py-4">{bank.code}</td>
                      <td className="px-4 py-4">{bank.method}</td>
                      <td className="px-4 py-4">
                        <Toggle checked={bank.listed} onToggle={() => toggleBank(bank.id, "listed")} />
                      </td>
                      <td className="px-4 py-4">
                        <Toggle checked={bank.active} onToggle={() => toggleBank(bank.id, "active")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TableShell>
        )}
      </div>
    );
  }

  function renderCompanies() {
    return (
      <TableShell title="Sirketler">
        <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
          <input
            value={companySearch}
            onChange={(event) => setCompanySearch(event.target.value)}
            placeholder="Sirket ara"
            className="sf-input"
          />
          <label className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white/55">
            <Toggle checked={onlyActiveCompanies} onToggle={() => setOnlyActiveCompanies((value) => !value)} />
            <span>Sadece aktif sirketler</span>
          </label>
          <div className="rounded-2xl border border-[#ff7a1a]/50 bg-white/[0.03] px-4 py-3 text-sm text-white/80">1</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm text-white/72">
            <thead className="text-white/35">
              <tr>
                <th className="px-4 py-3 font-medium">Sirket Adi</th>
                <th className="px-4 py-3 font-medium">Min Yatirim</th>
                <th className="px-4 py-3 font-medium">Max Yatirim</th>
                <th className="px-4 py-3 font-medium">Min Cekim</th>
                <th className="px-4 py-3 font-medium">Max Cekim</th>
                <th className="px-4 py-3 font-medium">Aktif</th>
                <th className="px-4 py-3 font-medium">Yatirim Aktif</th>
                <th className="px-4 py-3 font-medium">Cekim Aktif</th>
                <th className="px-4 py-3 font-medium">Tarih</th>
              </tr>
            </thead>
            <tbody>
              {filteredCompanies.map((row) => (
                <tr key={row.id} className="border-t border-white/6">
                  <td className="px-4 py-4 font-semibold text-white">{row.name}</td>
                  <td className="px-4 py-4">{row.minInvestment}</td>
                  <td className="px-4 py-4">{row.maxInvestment}</td>
                    <td className="px-4 py-4">{row.minWithdrawal}</td>
                    <td className="px-4 py-4">{row.maxWithdrawal}</td>
                    <td className="px-4 py-4">
                      <Toggle
                        checked={row.active}
                        onToggle={() => updateCompany(row.id, "active")}
                        disabled={!canManageCompanies}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <Toggle
                        checked={row.depositActive}
                        onToggle={() => updateCompany(row.id, "depositActive")}
                        disabled={!canManageCompanies}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <Toggle
                        checked={row.withdrawalActive}
                        onToggle={() => updateCompany(row.id, "withdrawalActive")}
                        disabled={!canManageCompanies}
                      />
                    </td>
                  <td className="px-4 py-4 text-xs text-white/55">
                    <div>Olusturulma: {row.createdAt}</div>
                    <div>Guncelleme: {row.updatedAt}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TableShell>
    );
  }

  function renderProfile() {
    return (
      <div className="space-y-6">
        <Panel className="p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-2xl font-semibold text-white">Profil Ayarlari</h3>
              <p className="mt-2 text-sm text-white/45">
                Referans tasarimdaki gibi hesap yonetimi ve guvenlik alanlari burada toplandi.
              </p>
            </div>
            <StatusBadge tone={profile.twoFactor ? "green" : "amber"}>
              {profile.twoFactor ? "Iki adimli dogrulama acik" : "Iki adimli dogrulama pasif"}
            </StatusBadge>
          </div>
        </Panel>

        <Panel className="p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm text-white/45">Isim</span>
              <input
                value={profile.fullName}
                onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))}
                className="sf-input"
              />
            </label>
              <label className="grid gap-2">
                <span className="text-sm text-white/45">Email</span>
                <input
                  value={profile.email}
                  readOnly
                  className="sf-input opacity-70"
                />
              </label>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
            <label className="grid gap-2">
              <span className="text-sm text-white/45">Kullanici adi</span>
              <input
                value={profile.username}
                onChange={(event) => setProfile((current) => ({ ...current, username: event.target.value }))}
                className="sf-input"
              />
            </label>
            <label className="flex items-end gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-4 text-sm text-white/60">
              <Toggle
                checked={profile.twoFactor}
                onToggle={() => setProfile((current) => ({ ...current, twoFactor: !current.twoFactor }))}
              />
              <span>Iki adimli dogrulama</span>
            </label>
          </div>
        </Panel>

        <Panel className="p-6">
          <h3 className="text-xl font-semibold text-white">Parola Degistir</h3>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-2">
              <span className="text-sm text-white/45">Eski sifre</span>
              <input
                type="password"
                value={profile.currentPassword}
                onChange={(event) => setProfile((current) => ({ ...current, currentPassword: event.target.value }))}
                className="sf-input"
              />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm text-white/45">Yeni parola</span>
                <input
                  type="password"
                  value={profile.newPassword}
                  onChange={(event) => setProfile((current) => ({ ...current, newPassword: event.target.value }))}
                  className="sf-input"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm text-white/45">Yeni parolayi onayla</span>
                <input
                  type="password"
                  value={profile.confirmPassword}
                  onChange={(event) => setProfile((current) => ({ ...current, confirmPassword: event.target.value }))}
                  className="sf-input"
                />
              </label>
            </div>
            <div className="text-sm leading-7 text-white/45">
              Minimum 8 karakter, buyuk harf, kucuk harf, sayi ve ozel karakter onerilir.
            </div>
            <div>
                <button
                  type="button"
                  onClick={saveProfile}
                  className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white"
                >
                  Kaydet
                </button>
            </div>
          </div>
        </Panel>
      </div>
    );
  }

  function renderContent() {
    switch (activePage) {
      case "dashboard":
        return renderDashboard();
      case "deposits":
        return renderDeposits();
      case "withdrawals":
        return renderWithdrawals();
      case "banking":
        return renderBanking();
      case "companies":
        return renderCompanies();
      case "profile":
        return renderProfile();
      default:
        return renderDashboard();
    }
  }

  function renderLoginScreen() {
    return (
      <main className="sf-shell min-h-screen text-white">
        <div className="mx-auto flex min-h-screen max-w-[1460px] items-center justify-center px-4 py-8 md:px-6 lg:px-8">
          <Panel className="w-full max-w-[540px] p-7 md:p-8">
              <div className="mb-6">
                <div className="text-[28px] font-black tracking-tight text-white">
                  SANCHEZ<span className="text-[#9f6cff]">FAST</span>
                </div>
                <h2 className="mt-5 text-2xl font-semibold text-white">Giris Yap</h2>
                <p className="mt-2 text-sm text-white/44">
                  E-posta adresin ve sifren ile panele devam et.
                </p>
              </div>

              <form className="grid gap-4" onSubmit={handleLoginSubmit}>
                <label className="grid gap-2">
                  <span className="text-sm text-white/52">Email</span>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(event) => {
                      setLoginForm((current) => ({ ...current, email: event.target.value }));
                      if (loginError) {
                        setLoginError("");
                      }
                    }}
                    className="sf-input"
                    placeholder="Email adresi"
                    autoComplete="email"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm text-white/52">Sifre</span>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(event) => {
                      setLoginForm((current) => ({ ...current, password: event.target.value }));
                      if (loginError) {
                        setLoginError("");
                      }
                    }}
                    className="sf-input"
                    placeholder="Sifreniz"
                    autoComplete="current-password"
                  />
                </label>

                {loginError ? (
                  <div className="rounded-[16px] border border-rose-400/20 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-100">
                    {loginError}
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="mt-2 rounded-[18px] bg-[linear-gradient(90deg,#7a42ff_0%,#9e68ff_100%)] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(122,66,255,0.28)] transition hover:brightness-110"
                >
                  Panele Giris Yap
                </button>
              </form>
          </Panel>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return renderLoginScreen();
  }

  return (
      <main className="sf-shell min-h-screen text-white">
      <div className="mx-auto max-w-[1460px] px-4 pb-12 pt-4 md:px-6 lg:px-8">
        <div className="sf-frame overflow-hidden rounded-[28px]">
          <header className="sf-topbar border-b border-white/8 px-5 py-4 md:px-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-6">
                <div className="text-[28px] font-black tracking-tight text-white">
                  SANCHEZ<span className="text-[#9f6cff]">FAST</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-white/70">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-black/70 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]" />
                  <div>
                    <div className="text-base text-white">{currentAuthUser?.displayName ?? "Sanchez"}</div>
                    <div className="text-sm text-white/45">
                      @{currentAuthUser?.username ?? "sanchezfast"} · {currentAuthUser?.email ?? "sanchez@sanchezfast.com"}
                    </div>
                  </div>
                </div>
                <button className="rounded-full p-2 text-white/55 hover:bg-white/[0.05]">
                  <BellIcon />
                </button>
                <button className="rounded-full p-2 text-white/55 hover:bg-white/[0.05]">
                  <GearIcon />
                </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2 text-sm font-medium text-white/75"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LogoutIcon />
                      Logout
                  </span>
                </button>
              </div>
            </div>
          </header>

          <nav className="sf-nav border-b border-white/8 px-4 md:px-6">
            <div className="hide-scrollbar flex gap-1 overflow-x-auto py-3">
              {pages.map((page) => {
                const active = page.key === activePage;
                return (
                  <button
                    key={page.key}
                    type="button"
                    onClick={() => setActivePage(page.key)}
                    className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-white/[0.06] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]"
                        : "text-white/55 hover:bg-white/[0.03] hover:text-white/78"
                    }`}
                  >
                    {navIcon(page.key)}
                    <span>{page.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="relative min-h-[760px] px-4 py-5 md:px-6 md:py-6">
            {flashMessage ? (
              <div className="mb-5 rounded-2xl border border-violet-400/20 bg-violet-500/[0.09] px-4 py-3 text-sm text-violet-100">
                {flashMessage}
              </div>
            ) : null}
            {renderContent()}
          </div>
        </div>
      </div>

      {showAccountModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-[460px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,#43375f_0%,#392f56_100%)] p-0 shadow-[0_35px_90px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
              <h3 className="text-[18px] font-semibold text-white">
                {editingAccountId ? "Banka hesabini duzenle" : "Yeni banka hesabi ekle"}
              </h3>
              <button
                type="button"
                onClick={closeAccountModal}
                className="rounded-xl px-2 py-1 text-2xl leading-none text-white/55"
              >
                ×
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-5">
            <div className="grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm text-white/80">AD SOYAD</span>
                <input
                  value={accountForm.holder}
                  onChange={(event) => setAccountForm((current) => ({ ...current, holder: event.target.value }))}
                  className="sf-input"
                  placeholder="Ad Soyad"
                />
              </label>
              <div className="grid gap-2">
                <span className="text-sm text-white/80">Banka</span>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenDropdownId((current) => (current === "account-modal-bank" ? null : "account-modal-bank"));
                    }}
                    className={`sf-select-button ${
                      openDropdownId === "account-modal-bank"
                        ? "border-[#ff8a1d] shadow-[0_0_0_1px_rgba(255,138,29,0.18),0_8px_24px_rgba(255,138,29,0.14)]"
                        : ""
                    }`}
                  >
                    <span>{accountForm.bank}</span>
                    <span className={`transition ${openDropdownId === "account-modal-bank" ? "rotate-180 text-[#ffb06e]" : ""}`}>v</span>
                  </button>
                  {openDropdownId === "account-modal-bank" ? (
                    <div className="sf-select-menu">
                      {modalBankOptions.map((option) => (
                        <button
                          key={option.code}
                          type="button"
                          onClick={() => {
                            setAccountForm((current) => ({
                              ...current,
                              bank: option.label,
                              bankCode: option.code,
                            }));
                            setOpenDropdownId(null);
                          }}
                          className="sf-select-item"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              <label className="grid gap-2">
                <span className="text-sm text-white/80">IBAN - (TR, PAROLAPARA, POPYPARA, PAPEL)</span>
                <div className="flex overflow-hidden rounded-2xl border border-white/8 bg-white/[0.03]">
                  <span className="flex items-center border-r border-white/8 bg-white/[0.04] px-4 text-sm font-semibold text-white/75">
                    TR
                  </span>
                  <input
                    value={accountForm.iban.startsWith("TR") ? accountForm.iban.slice(2) : accountForm.iban}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        iban: `TR${event.target.value.replace(/^TR/i, "")}`,
                      }))
                    }
                    className="w-full bg-transparent px-4 py-3 outline-none placeholder:text-white/25"
                    placeholder="00 0000 0000 0000 0000 0000 00"
                  />
                </div>
              </label>
              <div className="grid gap-2">
                <span className="text-sm text-white/80">Sirket</span>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenDropdownId((current) =>
                        current === "account-modal-company" ? null : "account-modal-company",
                      );
                    }}
                    className={`sf-select-button ${
                      openDropdownId === "account-modal-company"
                        ? "border-[#ff8a1d] shadow-[0_0_0_1px_rgba(255,138,29,0.18),0_8px_24px_rgba(255,138,29,0.14)]"
                        : ""
                    }`}
                  >
                    <span>{accountForm.company}</span>
                    <span className={`transition ${openDropdownId === "account-modal-company" ? "rotate-180 text-[#ffb06e]" : ""}`}>v</span>
                  </button>
                  {openDropdownId === "account-modal-company" ? (
                    <div className="sf-select-menu">
                      {companies.map((company) => (
                        <button
                          key={company.id}
                          type="button"
                          onClick={() => {
                            setAccountForm((current) => ({ ...current, company: company.name }));
                            setOpenDropdownId(null);
                          }}
                          className="sf-select-item"
                        >
                          {company.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              <label className="grid gap-2">
                <span className="text-sm text-white/80">Minimum Tutar</span>
                <input
                  value={accountForm.minAmount}
                  onChange={(event) => setAccountForm((current) => ({ ...current, minAmount: event.target.value }))}
                  className="sf-input"
                  placeholder="0"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm text-white/80">Maximum Tutar</span>
                <input
                  value={accountForm.maxAmount}
                  onChange={(event) => setAccountForm((current) => ({ ...current, maxAmount: event.target.value }))}
                  className="sf-input"
                  placeholder="0"
                />
              </label>
              <label className="mt-4 flex items-center justify-between rounded-2xl px-1 py-2 text-sm text-white/80">
                <span>Aktif mi?</span>
                <Toggle
                  checked={accountForm.active}
                  onToggle={() => setAccountForm((current) => ({ ...current, active: !current.active }))}
                />
              </label>
            </div>

            <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={addBankAccount}
                  className="rounded-xl bg-[linear-gradient(90deg,#ff7a12_0%,#ff8e1f_100%)] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_rgba(255,122,18,0.28)]"
                >
                  {editingAccountId ? "Guncelle" : "Kaydet"}
                </button>
              <button
                type="button"
                onClick={closeAccountModal}
                className="rounded-xl bg-[#6c3f58] px-5 py-3 text-sm font-semibold text-[#ff8f9c]"
              >
                Vazgec
              </button>
            </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
