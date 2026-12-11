import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormularioUsuario from "./FormularioUsuario";

const usuarioValido = {
    run: "123456785",
    nombres: "Camila",
    apellidos: "Rojas Muñoz",
    correo: "camila.rojas@gmail.com",
    rol: "Administrador",
};

function dibujarFormulario(usuarioAEditar = null) {
    const onSubmit = vi.fn();
    const onCancelar = vi.fn();
    render(
        <FormularioUsuario
            usuarioAEditar={usuarioAEditar}
            onSubmit={onSubmit}
            onCancelar={onCancelar}
        />
    );
    return { onSubmit, onCancelar };
}

describe("FormularioUsuario", () => {
    describe("modo crear", () => {
        it("muestra el RUN editable y el botón Agregar usuario", () => {
            dibujarFormulario();

            expect(screen.getByLabelText("RUN")).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Agregar usuario" })).toBeInTheDocument();
        });

        it("no llama a onSubmit y muestra errores si se envía vacío", async () => {
            const { onSubmit } = dibujarFormulario();

            await userEvent.click(screen.getByRole("button", { name: "Agregar usuario" }));

            expect(onSubmit).not.toHaveBeenCalled();
            expect(screen.getByText(/RUN inválido/)).toBeInTheDocument();
            expect(screen.getByText("Seleccione un rol.")).toBeInTheDocument();
        });

        it("muestra los campos de contraseña y las opciones de rol", () => {
            dibujarFormulario();

            expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
            expect(screen.getByLabelText("Confirmar Contraseña")).toBeInTheDocument();
            expect(screen.getByRole("option", { name: "Vendedor" })).toBeInTheDocument();
        });

        it("no pide región, comuna ni dirección (el cliente las completa en su perfil)", () => {
            dibujarFormulario();

            expect(screen.queryByLabelText("Región")).not.toBeInTheDocument();
            expect(screen.queryByLabelText("Comuna")).not.toBeInTheDocument();
            expect(screen.queryByLabelText("Dirección")).not.toBeInTheDocument();
        });

        it("avisa cuando la confirmación de contraseña no coincide", async () => {
            dibujarFormulario();

            await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
            await userEvent.type(screen.getByLabelText("Confirmar Contraseña"), "x");

            expect(screen.getByText("Las contraseñas no coinciden.")).toBeInTheDocument();
        });

        it("rechaza un correo con dominio no permitido", async () => {
            dibujarFormulario();

            await userEvent.type(screen.getByLabelText("Correo Electrónico"), "ana@yahoo.com");

            expect(screen.getByText(/Correo inválido/)).toBeInTheDocument();
        });

        it("llama a onSubmit con los datos, sin confirmarContrasena, cuando todo es válido", async () => {
            const { onSubmit } = dibujarFormulario();

            await userEvent.type(screen.getByLabelText("RUN"), "123456785");
            await userEvent.type(screen.getByLabelText("Nombres"), "Camila");
            await userEvent.type(screen.getByLabelText("Apellidos"), "Rojas Muñoz");
            await userEvent.type(screen.getByLabelText("Correo Electrónico"), "camila.rojas@gmail.com");
            await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
            await userEvent.type(screen.getByLabelText("Confirmar Contraseña"), "1234");
            await userEvent.selectOptions(screen.getByLabelText("Rol"), "Vendedor");
            await userEvent.click(screen.getByRole("button", { name: "Agregar usuario" }));

            expect(onSubmit).toHaveBeenCalledTimes(1);
            expect(onSubmit).toHaveBeenCalledWith({
                run: "123456785",
                nombres: "Camila",
                apellidos: "Rojas Muñoz",
                correo: "camila.rojas@gmail.com",
                contrasena: "1234",
                rol: "Vendedor",
            });
        });
    });

    describe("modo editar", () => {
        it("precarga los datos, muestra el RUN como texto y el botón Guardar cambios", () => {
            dibujarFormulario(usuarioValido);

            expect(screen.getByLabelText("Nombres")).toHaveValue("Camila");
            expect(screen.getByLabelText("Correo Electrónico")).toHaveValue("camila.rojas@gmail.com");
            expect(screen.getByText("123456785")).toBeInTheDocument();
            expect(screen.queryByRole("textbox", { name: "RUN" })).not.toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeInTheDocument();
        });

        it("no pide contraseña al editar", () => {
            dibujarFormulario(usuarioValido);

            expect(screen.queryByLabelText("Contraseña")).not.toBeInTheDocument();
            expect(screen.queryByLabelText("Confirmar Contraseña")).not.toBeInTheDocument();
        });

        it("llama a onSubmit con los datos del usuario cuando todo es válido", async () => {
            const { onSubmit } = dibujarFormulario(usuarioValido);

            await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

            expect(onSubmit).toHaveBeenCalledTimes(1);
            expect(onSubmit).toHaveBeenCalledWith(usuarioValido);
        });

        it("marca error y no envía si un nombre queda demasiado corto", async () => {
            const { onSubmit } = dibujarFormulario(usuarioValido);

            await userEvent.clear(screen.getByLabelText("Nombres"));
            await userEvent.type(screen.getByLabelText("Nombres"), "A");
            expect(screen.getByText("Ingrese un valor válido (2 a 50 caracteres).")).toBeInTheDocument();

            await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
            expect(onSubmit).not.toHaveBeenCalled();
        });
    });

    describe("botón Cancelar", () => {
        it("llama a onCancelar sin enviar el formulario", async () => {
            const { onSubmit, onCancelar } = dibujarFormulario();

            await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

            expect(onCancelar).toHaveBeenCalledTimes(1);
            expect(onSubmit).not.toHaveBeenCalled();
        });
    });
});