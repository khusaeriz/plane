# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

from django.urls import path

from plane.api.views.custom_property import (
    CustomPropertyListCreateAPIEndpoint,
    CustomPropertyDetailAPIEndpoint,
    CustomPropertyBulkReorderAPIEndpoint,
)

urlpatterns = [
    path(
        "workspaces/<str:slug>/projects/<uuid:project_id>/custom-properties/",
        CustomPropertyListCreateAPIEndpoint.as_view(http_method_names=["get", "post"]),
        name="project-custom-properties",
    ),
    path(
        "workspaces/<str:slug>/projects/<uuid:project_id>/custom-properties/<uuid:property_id>/",
        CustomPropertyDetailAPIEndpoint.as_view(http_method_names=["get", "patch", "delete"]),
        name="project-custom-property-detail",
    ),
    path(
        "workspaces/<str:slug>/projects/<uuid:project_id>/custom-properties/bulk-reorder/",
        CustomPropertyBulkReorderAPIEndpoint.as_view(http_method_names=["patch"]),
        name="project-custom-properties-bulk-reorder",
    ),
]
