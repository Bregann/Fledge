using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261224135849_HashRefreshTokens : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.RenameColumn(
            name: "Token",
            table: "UserRefreshTokens",
            newName: "TokenHash");

        migrationBuilder.RenameIndex(
            name: "IX_UserRefreshTokens_Token",
            table: "UserRefreshTokens",
            newName: "IX_UserRefreshTokens_TokenHash");

        migrationBuilder.AddColumn<Guid>(
            name: "SessionId",
            table: "UserRefreshTokens",
            type: "uuid",
            nullable: false,
            defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

        migrationBuilder.CreateIndex(
            name: "IX_UserRefreshTokens_SessionId",
            table: "UserRefreshTokens",
            column: "SessionId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_UserRefreshTokens_SessionId",
            table: "UserRefreshTokens");

        migrationBuilder.DropColumn(
            name: "SessionId",
            table: "UserRefreshTokens");

        migrationBuilder.RenameColumn(
            name: "TokenHash",
            table: "UserRefreshTokens",
            newName: "Token");

        migrationBuilder.RenameIndex(
            name: "IX_UserRefreshTokens_TokenHash",
            table: "UserRefreshTokens",
            newName: "IX_UserRefreshTokens_Token");
    }
}
