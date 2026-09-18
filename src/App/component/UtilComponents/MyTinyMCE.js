/** @format */

import React from "react";
import { Editor } from "@tinymce/tinymce-react";
import "./tiny.css";

const MyTinyEditor = ({
  id,
  content,
  handleEditorChange,
  setOpenEditor,
  placeholder,
}) => {
  const TINYMCE_API_KEY = "uymztgg0kfkjgzgldhpbwt7thlra2b1g9d451lu1mww6rg4h";

  return (
    <Editor
      id={id}
      name="tinymce"
      value={content}
      onEditorChange={handleEditorChange}
      apiKey={TINYMCE_API_KEY}
      init={{
        placeholder: placeholder,
        menubar: false,
        paste_data_images: true,
        plugins: "lists link file image paste wordcount",
        content_style:
          "body { color: #000000de; font-size: 12pt; font-family: Arial; }",
        toolbar:
          "fontselect fontsizeselect bold italic alignleft aligncenter alignright underline bullist numlist",
        setup: function (editor) {
          editor.ui.registry.addButton("customInsertButton", {
            text: "Finish",
            onAction: function (_) {
              if (typeof setOpenEditor === "function") {
                setOpenEditor(false);
              }
            },
          });
        },
      }}
    />
  );
};

export default MyTinyEditor;