import React from "react";
import styled from "styled-components";

import CircularProgress from "@mui/material/CircularProgress";

import useAppState from "src/popup-script/widget/hooks/use-app-state";

const Label = styled.label`
    -webkit-font-smoothing: antialiased;
    font-size: 42px;
    font-weight: bold;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    padding-right: 8px;
    margin: 3px;
    background-color: #19AB27;
    color: white;
`;

export default () => {
  const {
    somethingInProgress,
    setSomethingInProgress,
  } = useAppState([
    "somethingInProgress",
    "setSomethingInProgress",
  ]);
  console.log("somethingInProgress", somethingInProgress);
  const onChange = (event) => {
    const fileList = event.target.files;

    const file = fileList[0];
    console.log("File name:", file.name);
    console.log("File size:", file.size, "bytes");
    if (file) {
      setSomethingInProgress("import");
      const reader = new FileReader();

      reader.onload = async (e) => {
        // TODO its not good at  all!!!
        // look at this https://gist.github.com/peteroupc/b79a42fffe07c2a87c28
        // even better https://stackoverflow.com/questions/14438187/javascript-filereader-parsing-long-file-in-chunks (part with response and chaining)
        const fileContents = e.target.result;
        chrome.storage.local.set({ [file.name]: fileContents });

        const payload = {
          cmd: "importSessions",
          fileName: file.name,
        };

        const { error } = await chrome.runtime.sendMessage(payload);
        setSomethingInProgress("");
        const messageElement = document.getElementById("message");
        if (!error) {
          messageElement.textContent = "succesfully imported";
          /* eslint-disable-next-line no-param-reassign */
          event.target.value = null;
        } else {
          messageElement.textContent = error;
        }
      };

      reader.onerror = (e) => {
        console.error("Error reading file:", e.target.error);
      };

      reader.readAsText(file);
    }
  };

  return (
    (!somethingInProgress || somethingInProgress !== "import") ? (
      <>
        <Label for="file-upload">Import sessions</Label>
        <input type="file" accept="text/html" id="file-upload" onChange={onChange} />
        <div id="message" />
      </>
    ) : (
      <CircularProgress />
    )
  );
};
