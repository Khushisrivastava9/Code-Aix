const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
// const API_KEY = import.meta.env.VITE_API_KEY || "API_KEY not found.";
// const GITHUB_TOKEN = import.meta.env.GITHUB_TOKEN || "Token_Not_Found";

import {
  SUCCESS,
  IS_ERROR,
  IMPORT_ERROR,
  DEBUG_LOADING,
  IMPORT_LOADING,
  CodeAix_KEY,
  CONVERT_LOADING,
  SUCCESS_USERNAME,
  RUN_CODE_LOADING,
  REPO_CLICK_ERROR,
  CONNECTION_LOADING,
  CONNECTION_SUCCESS,
  REPO_CLICK_SUCCESS,
  FILE_CLICKED_SUCCESS,
  FOLDER_CLICK_SUCCESS,
  QUALITY_CHECK_LOADING,
} from "./Context";

import axios from "axios";

// const githubConfig = {
//   headers: {
//     Authorization: `Bearer ${GITHUB_TOKEN}`,
//     "X-GitHub-Api-Version": "2022-11-28",
//   },
// };

// Function for Run Code Request
export const RunCodeReq = async (
  dispatch: any,
  reqActive: boolean,
  chakraToast: any,
  codeInpVal: any
) => {
  if (reqActive) return;
  chakraToast.closeAll();
  if (!codeInpVal || codeInpVal.length <= 5)
    return chakraToast({
      title: "Attention!",
      description: "No valid code snippet detected to run yet.",
      status: "warning",
      isClosable: true,
    });
  dispatch({ type: RUN_CODE_LOADING });
  try {
    const RunCodeRes = await axios.post(
      `${API_URL}/run`,
      { code: codeInpVal },
      { headers: { "Content-Type": "application/json" } }
    );

    dispatch({
      type: SUCCESS,
      payload:
        RunCodeRes?.data?.response ||
        "Something went wrong while running your code, please contact the developer!" +
          "\n" +
          "\n",
    });
    // console.log("Run Code Response :-", RunCodeRes?.data);
  } catch (error) {
    dispatch({ type: IS_ERROR });
    chakraToast({
      title: "Something Went Wrong!",
      description: "Please try again after sometime.",
      status: "error",
      isClosable: true,
    });
    console.log("Run Code Request Error :-", error);
  }
};

// Function for Debug Request
export const DebugReq = async (
  dispatch: any,
  reqActive: boolean,
  chakraToast: any,
  codeInpVal: any
) => {
  if (reqActive) return;
  chakraToast.closeAll();
  if (!codeInpVal || codeInpVal.length <= 5)
    return chakraToast({
      title: "Attention!",
      description: "A valid code is required for debugging.",
      status: "warning",
      isClosable: true,
    });
  dispatch({ type: DEBUG_LOADING });
  try {
    const DebugRes = await axios.post(
      `${API_URL}/debug`,
      { code: codeInpVal },
      { headers: { "Content-Type": "application/json" } }
    );
    dispatch({
      type: SUCCESS,
      payload:
        DebugRes?.data?.response ||
        "Something went wrong while debugging your code, please contact the developer!" +
          "\n" +
          "\n",
    });
    // console.log("Debug Response :-", DebugRes?.data);
  } catch (error) {
    dispatch({ type: IS_ERROR });
    chakraToast({
      title: "Something Went Wrong!",
      description: "Please try again after sometime.",
      status: "error",
      isClosable: true,
    });
    console.log("Debug Request Error :-", error);
  }
};

// Function for Code Quality Check Request
export const CheckQualityReq = async (
  dispatch: any,
  reqActive: boolean,
  chakraToast: any,
  codeInpVal: any
) => {
  if (reqActive) return;
  chakraToast.closeAll();
  if (!codeInpVal || codeInpVal.length <= 5)
    return chakraToast({
      title: "Attention!",
      description: "No valid code detected for quality check.",
      status: "warning",
      isClosable: true,
    });
  dispatch({ type: QUALITY_CHECK_LOADING });
  try {
    const QualityCheckRes = await axios.post(
      `${API_URL}/qualityCheck`,
      { code: codeInpVal },
      { headers: { "Content-Type": "application/json" } }
    );
    dispatch({
      type: SUCCESS,
      payload:
        QualityCheckRes?.data?.response ||
        "Something went wrong while debugging your code, please contact the developer!" +
          "\n" +
          "\n",
    });
    // console.log("Quality Check Response :-", QualityCheckRes?.data);
  } catch (error) {
    dispatch({ type: IS_ERROR });
    chakraToast({
      title: "Something Went Wrong!",
      description: "Please try again after sometime.",
      status: "error",
      isClosable: true,
    });
    console.log("Quality Check Request Error :-", error);
  }
};

// Function for Convert Request
export const ConvertReq = async (
  dispatch: any,
  reqActive: boolean,
  chakraToast: any,
  codeInpVal: any,
  selectedlanguage: string
) => {
  if (reqActive) return;
  chakraToast.closeAll();
  if (!codeInpVal || codeInpVal.length <= 5)
    return chakraToast({
      title: "Attention!",
      description: `Please provide a valid code to convert it to ${selectedlanguage}`,
      status: "warning",
      isClosable: true,
    });
  dispatch({ type: CONVERT_LOADING });
  try {
    const ConvertRes = await axios.post(
      `${API_URL}/convert`,
      { code: codeInpVal, language: selectedlanguage },
      { headers: { "Content-Type": "application/json" } }
    );
    dispatch({
      type: SUCCESS,
      payload:
        ConvertRes?.data?.response ||
        "Something went wrong while converting your code, please contact the developer!" +
          "\n" +
          "\n",
    });
    // console.log("Convert Response :-", ConvertRes?.data);
  } catch (error) {
    dispatch({ type: IS_ERROR });
    chakraToast({
      title: "Something Went Wrong!",
      description: "Please try again after sometime.",
      status: "error",
      isClosable: true,
    });
    console.log("Convert Request Error :-", error);
  }
};

// Search Github User
export const SearchGithubUser = async (dispatch: any, userNameInp: string) => {
  dispatch({ type: IMPORT_LOADING });
  try {
    const [userNameRes, repoListRes] = await Promise.all([
      axios.get<any>(
        `https://api.github.com/users/${userNameInp}`
        // githubConfig
      ),
      axios.get<any>(
        `https://api.github.com/users/${userNameInp}/repos`
        // githubConfig
      ),
    ]);
    const LsData = GetLsData() || {};
    let dataToBeStored: any = {
      ...LsData,
      avatar_url: userNameRes?.data?.avatar_url || "",
      githubId: userNameRes?.data?.login || "",
      userName: userNameRes?.data?.name || "",
    };
    SetLsData(dataToBeStored);
    const reposList = repoListRes?.data || [];
    dispatch(
      reposList.length > 0
        ? {
            type: SUCCESS_USERNAME,
            payload: reposList,
          }
        : {
            type: IMPORT_ERROR,
            payload: "No Public Repository Found !",
          }
    );
    //  console.log("Github User Search Response :", repoListRes?.data);
  } catch (error: any) {
    dispatch({
      type: IMPORT_ERROR,
      payload: error?.response?.data?.message || "Something Went Wrong",
    });
    console.log(
      "Github Username Search Error :",
      error || "Something Went Wrong"
    );
  }
};

// Repo Click
export const GetRepoContents = async (
  dispatch: any,
  chakraToast: any,
  repoName: string
) => {
  dispatch({ type: IMPORT_LOADING });
  chakraToast.closeAll();
  const githubId = GetLsData()?.githubId || "";
  try {
    const repoContentRes = await axios.get(
      `https://api.github.com/repos/${githubId}/${repoName}/contents`
      // githubConfig
    );
    const payload = {
      currentRepoName: repoName,
      contentsArr: repoContentRes?.data || [],
    };
    dispatch({
      type: REPO_CLICK_SUCCESS,
      payload,
    });
    // console.log(`Repo Click Response  - ${repoName} :`, repoContentRes?.data);
  } catch (error: any) {
    chakraToast({
      title: error?.response?.data?.message || "Something Went Wrong",
      status: "error",
      position: "top",
    });
    dispatch({
      type: REPO_CLICK_ERROR,
      payload: error?.response?.data?.message || "Something Went Wrong",
    });
    console.log(
      `Repo Click Error - ${repoName} :`,
      error || "Something Went Wrong"
    );
  }
};

// Folder Click
export const FolderClickReq = async (
  dispatch: any,
  chakraToast: any,
  repoName: string = "Repo Name Not Found",
  folderPath: string = "Folder Path Not Found"
) => {
  dispatch({ type: IMPORT_LOADING });
  const githubId = GetLsData()?.githubId || "";
  try {
    const folderClickRes = await axios.get(
      `https://api.github.com/repos/${githubId}/${repoName}/contents/${folderPath}`
      // githubConfig
    );
    const payload = {
      pathsArr: GeneratePathObjects(folderPath),
      contentsArr: folderClickRes?.data || [],
    };
    dispatch({
      type: FOLDER_CLICK_SUCCESS,
      payload,
    });
    // console.log(
    //   `Folder Click Response - ${folderPath}  :`,
    //   folderClickRes?.data
    // );
  } catch (error: any) {
    chakraToast({
      title: error?.response?.data?.message || "Something Went Wrong",
      status: "error",
      position: "top",
    });
    dispatch({
      type: REPO_CLICK_ERROR,
      payload: error?.response?.data?.message || "Something Went Wrong",
    });
    console.log(
      `Folder Click Error - ${folderPath} :`,
      error || "Something Went Wrong"
    );
  }
};

// File Click
export const FileClickReq = async (
  dispatch: any,
  chakraToast: any,
  repoName: string = "Repo Name Not Found",
  filePath: string = "Folder Path Not Found"
) => {
  dispatch({ type: IMPORT_LOADING });
  const githubId = GetLsData()?.githubId || "";
  try {
    const fileClickRes = await axios.get(
      `https://api.github.com/repos/${githubId}/${repoName}/contents/${filePath}`
      // githubConfig
    );
    const payload = {
      pathsArr: GeneratePathObjects(filePath),
      clickedFileData: atob(fileClickRes?.data?.content) || "",
      downloadFileLink: fileClickRes?.data?.download_url || "",
      clickedFileName: fileClickRes?.data?.name || "",
    };
    dispatch({
      type: FILE_CLICKED_SUCCESS,
      payload,
    });
    // console.log(`File Click Response - ${filePath}  :`, fileClickRes?.data);
  } catch (error: any) {
    chakraToast({
      title: error?.response?.data?.message || "Something Went Wrong",
      status: "error",
      position: "top",
    });
    dispatch({
      type: REPO_CLICK_ERROR,
      payload: error?.response?.data?.message || "Something Went Wrong",
    });
    console.log(
      `File Click Error - ${filePath} :`,
      error || "Something Went Wrong"
    );
  }
};

// Function for Connecting the server on page mount, this request is made to homeroute on backend to wakeup the server
export const ConnectServer = (
  dispatch: any,
  reqActive: boolean,
  chakraToast: any
) => {
  if (!reqActive) {
    chakraToast.closeAll();
    dispatch({ type: CONNECTION_LOADING });
    axios
      .get(`${API_URL}/`)
      .then((res) => {
        dispatch({
          type: CONNECTION_SUCCESS,
        });
        console.log("Connected to Server:-", res.data?.message || res.data);
      })
      .catch((err: any) => {
        dispatch({ type: IS_ERROR });
        chakraToast({
          title: "Server Connection Error!",
          description: "Please contact the developer.",
          status: "error",
          isClosable: true,
        });
        console.log("Server Connection Error :-", err);
      });
  }
};

// Function for copying output to the clipboard
export const handleCopy = (chakraToast: any, valueToCopy: any) => {
  chakraToast.closeAll();
  if (!valueToCopy) {
    return chakraToast({
      title: "Output is empty.",
      status: "info",
      isClosable: true,
    });
  }
  navigator.clipboard
    .writeText(valueToCopy)
    .then(() => {
      chakraToast({
        title: "Output copied to clipboard.",
        status: "info",
        isClosable: true,
      });
    })
    .catch((error) => {
      console.error("Error copying to output :", error);
    });
};

// Set Data in localstorage
export const SetLsData = (objData: { [key: string]: any }) => {
  localStorage.setItem(CodeAix_KEY, JSON.stringify(objData));
};

// Get Data in localstorage
export const GetLsData = () => {
  const storedData = localStorage.getItem(CodeAix_KEY);
  return storedData ? JSON.parse(storedData) : {};
};

// This function takes a file/folder path and returns all the paths and name of folders inbetween
export function GeneratePathObjects(path: string) {
  const pathArray = path.split("/").filter((name: any) => name !== "");
  return pathArray.map((name: any, index: number) => ({
    name,
    path: pathArray.slice(0, index + 1).join("/"),
    index,
  }));
}

// This function takes a number as percentage and returns percentage of window.innerWidth in pixels
export const CalculateWidthFromPercentage = (percentage: number): number => {
  const windowWidth = window.innerWidth;
  const calculatedWidth = (percentage / 100) * windowWidth;
  return Math.floor(calculatedWidth);
};

// This function returns the stored font-size
export const GetStoredFontSize = () => {
  let storedFont = GetLsData()?.fontSize || 16;
  let numFont = Number(storedFont) || 16;
  if (numFont < 12) {
    numFont = 12;
  } else if (numFont > 42) {
    numFont = 27;
  }
  return numFont;
};

// This function returns the stored editor theme
export const GetStoredEditorTheme = (ThemesArr: any) => {
  const storedEditorTheme = GetLsData()?.editorTheme || "cobalt";
  const isThemePresent = ThemesArr.some(
    (obj: any) => obj?.theme === storedEditorTheme
  );
  return isThemePresent ? storedEditorTheme : ThemesArr[1]?.theme || "cobalt";
};

// This function returns name of the stored programming language
export const GetStoredLanguage = (LanguageArr: any) => {
  const storedLanguage = GetLsData()?.convertLanguage || "Javascript";
  const isLanguagePresent = LanguageArr.some(
    (obj: any) => obj?.name === storedLanguage
  );
  return isLanguagePresent
    ? storedLanguage
    : LanguageArr[0]?.name || "Javascript";
};
